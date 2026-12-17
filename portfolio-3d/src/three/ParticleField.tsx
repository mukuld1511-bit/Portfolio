import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PointMaterial, Points } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from './constants';

export interface ParticleFieldProps {
  reducedMotion?: boolean;
}

const POINT_COUNT = 2000;
const SPHERE_RADIUS = 12;

export function ParticleField({ reducedMotion = false }: ParticleFieldProps) {
  const groupRef = useRef<THREE.Group>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(POINT_COUNT * 3);
    for (let i = 0; i < POINT_COUNT; i += 1) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = SPHERE_RADIUS * Math.cbrt(Math.random());
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useEffect(() => {
    return () => {
      const grp = groupRef.current;
      if (!grp) return;
      grp.traverse((obj) => {
        const pts = obj as THREE.Points;
        pts.geometry?.dispose();
        const mat = pts.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
    };
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.02;
  });

  return (
    <group ref={groupRef} name="particle_field">
      <Points positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color={COLORS.violet}
          size={0.02}
          sizeAttenuation
          depthWrite={false}
          opacity={0.4}
        />
      </Points>
    </group>
  );
}
