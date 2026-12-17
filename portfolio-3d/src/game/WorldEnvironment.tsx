import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import * as THREE from 'three';
import { playerRuntime } from './gameState';
import { WORLD_BOUND, WORLD_ZONES } from './worldData';

export interface WorldEnvironmentProps {
  onGroundClick: (x: number, z: number) => void;
}

const MONOLITHS: [number, number, number][] = [
  [-21, 3.2, -21], [21, 3.2, -21], [-21, 3.2, 21], [21, 3.2, 21],
  [-22, 2.4, -3], [22, 2.4, -5], [-4, 2.6, -22], [5, 2.6, 22],
  [-18, 1.8, 6], [18, 1.8, -16], [4, 2.1, -18], [-17, 2.2, -19],
];

export function WorldEnvironment({ onGroundClick }: WorldEnvironmentProps) {
  const pointerDown = useRef({ x: 0, y: 0 });
  const markerRef = useRef<THREE.Mesh>(null);

  const conduits = useMemo(() => {
    return WORLD_ZONES.filter((z) => z.id !== 'about').map((z) => {
      const len = Math.hypot(z.position[0], z.position[2]);
      const angle = Math.atan2(z.position[0], z.position[2]);
      return {
        id: z.id,
        x: z.position[0] * 0.5,
        z: z.position[2] * 0.5,
        len,
        angle,
        color: z.accent,
      };
    });
  }, []);

  useFrame((state) => {
    const marker = markerRef.current;
    if (!marker) return;
    if (playerRuntime.target) {
      marker.visible = true;
      marker.position.set(playerRuntime.target[0], 0.04, playerRuntime.target[1]);
      const s = 1 + 0.15 * Math.sin(state.clock.elapsedTime * 6);
      marker.scale.set(s, s, 1);
    } else {
      marker.visible = false;
    }
  });

  return (
    <group>
      {/* Clickable Open-World Ground Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerDown={(e) => {
          pointerDown.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (Math.hypot(e.clientX - pointerDown.current.x, e.clientY - pointerDown.current.y) > 6) return;
          e.stopPropagation();
          const x = THREE.MathUtils.clamp(e.point.x, -WORLD_BOUND, WORLD_BOUND);
          const z = THREE.MathUtils.clamp(e.point.z, -WORLD_BOUND, WORLD_BOUND);
          onGroundClick(x, z);
        }}
      >
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial color="#0A0D13" roughness={0.9} metalness={0.08} />
      </mesh>

      <Grid
        position={[0, 0.01, 0]}
        args={[54, 54]}
        cellSize={1.5}
        cellThickness={0.6}
        cellColor="#1A2230"
        sectionSize={6}
        sectionThickness={1}
        sectionColor="#263244"
        fadeDistance={42}
        fadeStrength={1.2}
      />

      {/* Glowing Navigation Pathways from Central Plaza to Each Station */}
      {conduits.map((c) => (
        <group key={c.id} position={[c.x, 0.02, c.z]} rotation={[0, c.angle, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[0.9, 0.02, c.len]} />
            <meshStandardMaterial color="#141B26" roughness={0.75} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.014, 0]}>
            <boxGeometry args={[0.07, 0.01, c.len - 2.4]} />
            <meshStandardMaterial color={c.color} emissive={c.color} emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}

      {/* Architectural Perimeter Monoliths */}
      {MONOLITHS.map(([mx, mh, mz], idx) => (
        <group key={idx} position={[mx, 0, mz]}>
          <mesh position={[0, mh * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.95, mh, 0.95]} />
            <meshStandardMaterial color="#161D28" roughness={0.6} metalness={0.35} />
          </mesh>
          <mesh position={[0, mh + 0.06, 0]}>
            <boxGeometry args={[0.72, 0.08, 0.72]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#2EE6FF' : '#3FB950'}
              emissive={idx % 2 === 0 ? '#2EE6FF' : '#3FB950'}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}

      {/* Click-to-move Target Ring */}
      <mesh ref={markerRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.35, 0.48, 28]} />
        <meshBasicMaterial color="#2EE6FF" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
