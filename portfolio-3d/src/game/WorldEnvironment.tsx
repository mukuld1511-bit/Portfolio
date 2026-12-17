import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Grid, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH } from '../three/constants';
import { ChapterErrorBoundary } from '../three/Chapters/ChapterLoader';
import { playerRuntime } from './gameState';
import { WORLD_BOUND } from './worldData';

export interface WorldEnvironmentProps {
  onGroundClick: (x: number, z: number) => void;
}

function BlenderWorldArena() {
  const gltf = useGLTF('/models/world_arena.glb', DRACO_PATH);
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
    Object.values(actions).forEach((act) => act?.reset().play());
    return () => {
      Object.values(actions).forEach((act) => act?.stop());
    };
  }, [actions]);

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

export function WorldEnvironment({ onGroundClick }: WorldEnvironmentProps) {
  const pointerDown = useRef({ x: 0, y: 0 });
  const markerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const marker = markerRef.current;
    if (!marker) return;
    if (playerRuntime.target) {
      marker.visible = true;
      marker.position.set(playerRuntime.target[0], 0.08, playerRuntime.target[1]);
      const s = 1 + 0.15 * Math.sin(state.clock.elapsedTime * 6);
      marker.scale.set(s, s, 1);
    } else {
      marker.visible = false;
    }
  });

  return (
    <group>
      {/* Blender 4.5 Authored Open-World Compound, Pathways, Hub Monument & Tech Trees */}
      <ChapterErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <BlenderWorldArena />
        </Suspense>
      </ChapterErrorBoundary>

      {/* Clickable Ground Hit Plane */}
      <mesh
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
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
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <Grid
        position={[0, 0.015, 0]}
        args={[48, 48]}
        cellSize={1.5}
        cellThickness={0.5}
        cellColor="#1E293B"
        sectionSize={6}
        sectionThickness={0.9}
        sectionColor="#334155"
        fadeDistance={36}
        fadeStrength={1.2}
      />

      {/* Click-to-move Target Ring */}
      <mesh ref={markerRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.35, 0.48, 28]} />
        <meshBasicMaterial color="#2EE6FF" transparent opacity={0.92} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
