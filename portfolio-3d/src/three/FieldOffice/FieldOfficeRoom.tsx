import { Suspense, useEffect, useMemo, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { FieldRoom } from '../../data/fieldOffice';
import { DRACO_PATH } from '../constants';
import { ModelErrorBoundary } from '../ModelErrorBoundary';
import { cloneSceneWithMaterials, disposeObject3D } from '../dispose';

export interface FieldOfficeRoomProps {
  room: FieldRoom;
  selected: boolean;
  hovered: boolean;
  onSelect: (roomId: string) => void;
  onHover: (roomId: string | null) => void;
}

function RoomOutline({ bounds }: { bounds: THREE.Box3 }) {
  const { edgesGeo, lineMat, center } = useMemo(() => {
    const size = new THREE.Vector3();
    const mid = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(mid);
    const box = new THREE.BoxGeometry(
      Math.max(size.x + 0.14, 1.8),
      Math.max(size.y + 0.14, 1.1),
      Math.max(size.z + 0.14, 1.8),
    );
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    const mat = new THREE.LineBasicMaterial({ color: '#58A6FF' });
    return { edgesGeo: edges, lineMat: mat, center: mid };
  }, [bounds]);

  useEffect(() => {
    return () => {
      edgesGeo.dispose();
      lineMat.dispose();
    };
  }, [edgesGeo, lineMat]);

  return (
    <lineSegments
      geometry={edgesGeo}
      material={lineMat}
      position={[center.x, center.y, center.z]}
    />
  );
}

function RoomModelInner({
  room,
  selected,
  hovered,
  onSelect,
  onHover,
}: FieldOfficeRoomProps) {
  const gltf = useGLTF(room.modelUrl, DRACO_PATH);
  const [boxBounds, setBoxBounds] = useState<THREE.Box3 | null>(null);

  const cloned = useMemo(() => cloneSceneWithMaterials(gltf.scene), [gltf.scene]);

  useEffect(() => {
    const computed = new THREE.Box3().setFromObject(cloned.root);
    setBoxBounds(computed);
    return () => {
      disposeObject3D(cloned.root, cloned.materials);
    };
  }, [cloned]);

  useEffect(() => {
    const targetIntensity = selected ? 1.5 : 0.3;
    for (const led of cloned.leds) {
      led.material.emissiveIntensity = targetIntensity;
    }
  }, [cloned, selected]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(room.id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(room.id);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = '';
    onHover(null);
  };

  return (
    <group
      position={room.gridPos}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <primitive object={cloned.root} />
      {hovered && boxBounds && <RoomOutline bounds={boxBounds} />}
      {hovered && (
        <Html
          position={[0, 1.8, 0]}
          center
          distanceFactor={10}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              padding: '6px 10px',
              background: '#161B22',
              border: '1px solid #58A6FF',
              borderRadius: '8px',
              color: '#E6EDF3',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '11px',
              lineHeight: 1.35,
              whiteSpace: 'nowrap',
              boxShadow: '0 0 0 1px rgba(88,166,255,0.25)',
            }}
          >
            <span style={{ color: '#58A6FF', marginRight: 6 }}>{room.code}</span>
            <span>{room.name}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

export function FieldOfficeRoom(props: FieldOfficeRoomProps) {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <RoomModelInner {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
