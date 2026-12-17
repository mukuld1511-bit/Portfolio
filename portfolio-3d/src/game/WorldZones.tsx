import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH } from '../three/constants';
import { ChapterErrorBoundary } from '../three/Chapters/ChapterLoader';
import { navigatePlayerTo } from './gameState';
import { WORLD_ZONES, WorldZone } from './worldData';

export interface WorldZonesProps {
  activeZoneId: string | null;
  discoveredIds: Set<string>;
  onInspectZone: (zoneId: string) => void;
}

function StaticGlbProp({
  url,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: {
  url: string;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const gltf = useGLTF(url, DRACO_PATH);
  const scene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    return cloned;
  }, [gltf.scene]);

  return <primitive object={scene} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
}

function AnimatedStationModel({ zone }: { zone: WorldZone }) {
  const gltf = useGLTF(zone.modelUrl!, DRACO_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const scene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    cloned.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    return cloned;
  }, [gltf.scene]);

  const { actions } = useAnimations(gltf.animations, groupRef);

  useEffect(() => {
    Object.values(actions).forEach((act) => {
      act?.reset().play();
    });
    return () => {
      Object.values(actions).forEach((act) => act?.stop());
    };
  }, [actions]);

  return (
    <group
      ref={groupRef}
      position={zone.modelOffset ?? [0, 0, 0]}
      scale={zone.modelScale ?? 1.4}
      rotation={[0, zone.modelRotY ?? 0, 0]}
    >
      <primitive object={scene} />
    </group>
  );
}

function StationNode({
  zone,
  isActive,
  isDiscovered,
  onInspect,
}: {
  zone: WorldZone;
  isActive: boolean;
  isDiscovered: boolean;
  onInspect: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ringRef.current) return;
    const base = isActive ? 1.07 + 0.05 * Math.sin(state.clock.elapsedTime * 5) : 1.0;
    ringRef.current.scale.set(base, base, 1);
  });

  const ringColor = isActive ? '#FFFFFF' : isDiscovered ? '#3FB950' : zone.accent;
  const facingAngle = Math.atan2(-zone.position[0], -zone.position[2]);

  return (
    <group position={zone.position}>
      {/* Clickable Zone Trigger Ring */}
      <mesh
        ref={ringRef}
        position={[0, 0.16, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (isActive) onInspect();
          else navigatePlayerTo(zone.standPoint[0], zone.standPoint[1]);
        }}
      >
        <ringGeometry args={[zone.triggerRadius - 0.12, zone.triggerRadius, 48]} />
        <meshBasicMaterial color={ringColor} transparent opacity={isActive ? 0.92 : 0.42} side={THREE.DoubleSide} />
      </mesh>

      {/* Blender Station Model + Portal Arch (and Hall of Fame Wall at Zone 05) */}
      {zone.modelUrl && (
        <ChapterErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AnimatedStationModel zone={zone} />
            <StaticGlbProp
              url="/models/zone_arch.glb"
              position={[Math.sin(facingAngle) * 2.2, 0.05, Math.cos(facingAngle) * 2.2]}
              rotationY={facingAngle}
              scale={0.95}
            />
            {zone.id === 'hall' && (
              <StaticGlbProp
                url="/models/fieldoffice/hall_wall.glb"
                position={[-Math.sin(facingAngle) * 2.8, 0.1, -Math.cos(facingAngle) * 2.8]}
                rotationY={facingAngle}
                scale={0.9}
              />
            )}
          </Suspense>
        </ChapterErrorBoundary>
      )}

      {/* Floating In-World 3D Signpost */}
      <Html position={[0, 3.6, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
        <button
          type="button"
          className={`world-pin ${isActive ? 'active' : ''} ${isDiscovered ? 'discovered' : ''}`}
          style={{ ['--pin-accent' as string]: zone.accent }}
          onClick={() => {
            if (isActive) onInspect();
            else navigatePlayerTo(zone.standPoint[0], zone.standPoint[1]);
          }}
        >
          <span className="world-pin__code">{zone.code}</span>
          <span className="world-pin__name">{zone.short}</span>
          {isActive ? <span className="world-pin__prompt">[E]</span> : isDiscovered ? <span className="world-pin__ok">✓</span> : null}
        </button>
      </Html>
    </group>
  );
}

export function WorldZones({ activeZoneId, discoveredIds, onInspectZone }: WorldZonesProps) {
  return (
    <group>
      {WORLD_ZONES.map((zone) => (
        <StationNode
          key={zone.id}
          zone={zone}
          isActive={activeZoneId === zone.id}
          isDiscovered={discoveredIds.has(zone.id)}
          onInspect={() => onInspectZone(zone.id)}
        />
      ))}
    </group>
  );
}
