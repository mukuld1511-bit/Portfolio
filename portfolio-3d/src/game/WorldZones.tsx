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

function CentralHubMonument({ isActive }: { isActive: boolean }) {
  const crystalRef = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (!crystalRef.current) return;
    crystalRef.current.rotation.y += delta * 0.7;
    crystalRef.current.position.y = 1.9 + Math.sin(state.clock.elapsedTime * 2) * 0.12;
  });

  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.9, 1.15, 0.9, 8]} />
        <meshStandardMaterial color="#182130" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh ref={crystalRef} position={[0, 1.9, 0]} castShadow>
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#2EE6FF"
          emissive="#2EE6FF"
          emissiveIntensity={isActive ? 1.4 : 0.75}
          roughness={0.25}
          metalness={0.2}
        />
      </mesh>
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
    const base = isActive ? 1.08 + 0.06 * Math.sin(state.clock.elapsedTime * 5) : 1.0;
    ringRef.current.scale.set(base, base, 1);
  });

  const ringColor = isActive ? '#FFFFFF' : isDiscovered ? '#3FB950' : zone.accent;

  return (
    <group position={zone.position}>
      {/* Grounded Base Platform */}
      <mesh
        position={[0, 0.06, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (isActive) onInspect();
          else navigatePlayerTo(zone.standPoint[0], zone.standPoint[1]);
        }}
      >
        <cylinderGeometry args={[zone.collideRadius + 0.55, zone.collideRadius + 0.75, 0.12, 24]} />
        <meshStandardMaterial color="#131924" roughness={0.75} metalness={0.25} />
      </mesh>

      {/* Proximity Trigger Ring */}
      <mesh ref={ringRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[zone.triggerRadius - 0.12, zone.triggerRadius, 48]} />
        <meshBasicMaterial color={ringColor} transparent opacity={isActive ? 0.9 : 0.38} side={THREE.DoubleSide} />
      </mesh>

      {/* Blender 3D Station or Central Hub Monument */}
      {zone.modelUrl ? (
        <ChapterErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <AnimatedStationModel zone={zone} />
          </Suspense>
        </ChapterErrorBoundary>
      ) : (
        <CentralHubMonument isActive={isActive} />
      )}

      {/* Floating In-World 3D Signpost */}
      <Html position={[0, 3.3, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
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
