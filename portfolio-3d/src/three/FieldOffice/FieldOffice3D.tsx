import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { FIELD_ROOMS } from '../../data/fieldOffice';
import {
  DRACO_PATH,
  FIELD_OFFICE_MODELS,
  OVERHEAD_CAM_END,
  OVERHEAD_CAM_START,
  type Vec3,
} from '../constants';
import { ModelErrorBoundary } from '../ModelErrorBoundary';
import { cloneSceneWithMaterials, disposeObject3D } from '../dispose';
import { FieldOfficeRoom } from './FieldOfficeRoom';

export interface FieldOffice3DProps {
  selectedRoomId: string | null;
  hoveredRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  onHoverRoom: (roomId: string | null) => void;
  controlsRef: RefObject<OrbitControlsImpl | null>;
  reducedMotion?: boolean;
}

interface StaticPropProps {
  url: string;
  position?: Vec3;
  rotationY?: number;
}

function StaticPropInner({ url, position = [0, 0, 0], rotationY = 0 }: StaticPropProps) {
  const gltf = useGLTF(url, DRACO_PATH);
  const cloned = useMemo(() => cloneSceneWithMaterials(gltf.scene), [gltf.scene]);

  useEffect(() => {
    return () => {
      disposeObject3D(cloned.root, cloned.materials);
    };
  }, [cloned]);

  return (
    <primitive
      object={cloned.root}
      position={position}
      rotation={[0, rotationY, 0]}
    />
  );
}

function StaticProp(props: StaticPropProps) {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <StaticPropInner {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

export function FieldOffice3D({
  selectedRoomId,
  hoveredRoomId,
  onSelectRoom,
  onHoverRoom,
  controlsRef,
  reducedMotion = false,
}: FieldOffice3DProps) {
  const { camera } = useThree();
  const mountedRef = useRef<boolean>(false);
  const activeTweenRef = useRef<gsap.core.Tween[]>([]);

  const killTweens = () => {
    for (const tw of activeTweenRef.current) tw.kill();
    activeTweenRef.current = [];
  };

  useEffect(() => {
    const animateCamera = (
      pos: Vec3,
      target: Vec3,
      duration: number,
      ease: string,
    ) => {
      killTweens();
      const ctrl = controlsRef.current;

      if (reducedMotion) {
        camera.position.set(...pos);
        if (ctrl) {
          ctrl.target.set(...target);
          ctrl.update();
        } else {
          camera.lookAt(...target);
        }
        return;
      }

      const posTween = gsap.to(camera.position, {
        x: pos[0],
        y: pos[1],
        z: pos[2],
        duration,
        ease,
      });
      activeTweenRef.current.push(posTween);

      if (ctrl) {
        const tgtTween = gsap.to(ctrl.target, {
          x: target[0],
          y: target[1],
          z: target[2],
          duration,
          ease,
          onUpdate: () => ctrl.update(),
        });
        activeTweenRef.current.push(tgtTween);
      }
    };

    const room = FIELD_ROOMS.find(
      (r) =>
        selectedRoomId !== null &&
        (r.id.toLowerCase() === selectedRoomId.toLowerCase() ||
          r.code.toLowerCase() === selectedRoomId.toLowerCase()),
    );

    if (!mountedRef.current) {
      mountedRef.current = true;
      camera.position.set(...OVERHEAD_CAM_START.position);
      if (controlsRef.current) {
        controlsRef.current.target.set(...OVERHEAD_CAM_START.target);
        controlsRef.current.update();
      }
      if (room) {
        const [gx, gy, gz] = room.gridPos;
        animateCamera([gx + 1.8, gy + 2.6, gz + 3.0], [gx, gy + 0.35, gz], 1.2, 'power2.out');
      } else {
        animateCamera(OVERHEAD_CAM_END.position, OVERHEAD_CAM_END.target, 1.2, 'power2.out');
      }
      return killTweens;
    }

    if (room) {
      const [gx, gy, gz] = room.gridPos;
      animateCamera([gx + 1.8, gy + 2.6, gz + 3.0], [gx, gy + 0.35, gz], 1.0, 'power2.inOut');
    } else {
      animateCamera(OVERHEAD_CAM_END.position, OVERHEAD_CAM_END.target, 1.0, 'power2.inOut');
    }

    return killTweens;
  }, [selectedRoomId, camera, controlsRef, reducedMotion]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
      killTweens();
    };
  }, []);

  const normalizedSelected = selectedRoomId?.toLowerCase() ?? null;
  const normalizedHovered = hoveredRoomId?.toLowerCase() ?? null;

  return (
    <group>
      <StaticProp url={FIELD_OFFICE_MODELS.shell} position={[0, 0, 0]} />
      <StaticProp url={FIELD_OFFICE_MODELS.hallWall} position={[0, 0, -4.4]} />
      <StaticProp url={FIELD_OFFICE_MODELS.plaque} position={[-1.4, 1.2, -4.25]} />
      <StaticProp url={FIELD_OFFICE_MODELS.plaque} position={[1.4, 1.2, -4.25]} />
      <StaticProp url={FIELD_OFFICE_MODELS.trophy} position={[0, 0.7, -4.1]} />

      {FIELD_ROOMS.map((room) => (
        <FieldOfficeRoom
          key={room.id}
          room={room}
          selected={
            normalizedSelected === room.id.toLowerCase() ||
            normalizedSelected === room.code.toLowerCase()
          }
          hovered={
            normalizedHovered === room.id.toLowerCase() ||
            normalizedHovered === room.code.toLowerCase()
          }
          onSelect={(id) => onSelectRoom(id)}
          onHover={onHoverRoom}
        />
      ))}
    </group>
  );
}
