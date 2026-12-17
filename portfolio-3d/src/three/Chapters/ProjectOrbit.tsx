import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, COLORS, MODEL_PATHS } from '../constants';
import { ChapterComponentProps, ChapterModelHost } from './ChapterLoader';

const ORBIT_NODES = [
  { radius: 1.15, speed: 0.55, y: 0.18, phase: 0 },
  { radius: 1.32, speed: -0.4, y: -0.15, phase: 2.1 },
  { radius: 1.05, speed: 0.85, y: 0.05, phase: 4.2 },
];

export function ProjectOrbit({ activeChapter, reducedMotion = false }: ChapterComponentProps) {
  const isActive = activeChapter === 4;
  const cubeRefs = useRef<(THREE.Mesh | null)[]>([]);

  const cubeGeo = useMemo(() => new THREE.BoxGeometry(0.14, 0.14, 0.14), []);
  const cubeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: COLORS.violet,
        emissive: COLORS.violet,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: isActive ? 0.95 : 0.15,
      }),
    [],
  );

  useEffect(() => {
    cubeMat.opacity = isActive ? 0.95 : 0.15;
  }, [isActive, cubeMat]);

  useEffect(() => {
    return () => {
      cubeGeo.dispose();
      cubeMat.dispose();
    };
  }, [cubeGeo, cubeMat]);

  const handleTick = useCallback((root: THREE.Group, _asset: unknown, elapsed: number, delta: number) => {
    root.rotation.z += delta * 0.18;
    ORBIT_NODES.forEach((node, idx) => {
      const mesh = cubeRefs.current[idx];
      if (!mesh) return;
      const a = elapsed * node.speed + node.phase;
      mesh.position.set(Math.cos(a) * node.radius, node.y, Math.sin(a) * node.radius);
      mesh.rotation.y += delta * (0.6 + idx * 0.3);
    });
  }, []);

  return (
    <ChapterModelHost
      name="project_orbit"
      modelUrl={MODEL_PATHS.projectOrbit}
      position={CAMERA_KEYFRAMES[4].objectPos}
      fallbackColor={COLORS.violet}
      isActive={isActive}
      reducedMotion={reducedMotion}
      onTick={handleTick}
    >
      {ORBIT_NODES.map((node, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            cubeRefs.current[idx] = el;
          }}
          position={[Math.cos(node.phase) * node.radius, node.y, Math.sin(node.phase) * node.radius]}
          geometry={cubeGeo}
          material={cubeMat}
        />
      ))}
    </ChapterModelHost>
  );
}
