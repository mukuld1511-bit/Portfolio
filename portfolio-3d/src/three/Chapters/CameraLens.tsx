import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, COLORS, MODEL_PATHS } from '../constants';
import { ChapterComponentProps, ChapterModelHost } from './ChapterLoader';

export function CameraLens({ activeChapter, reducedMotion = false }: ChapterComponentProps) {
  const isActive = activeChapter === 1;
  const ringRef = useRef<THREE.Mesh>(null);

  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.18, 0.025, 12, 48), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: COLORS.cyan,
        transparent: true,
        opacity: isActive ? 0.8 : 0.15,
      }),
    [],
  );

  useEffect(() => {
    ringMat.opacity = isActive ? 0.8 : 0.15;
  }, [isActive, ringMat]);

  useEffect(() => {
    return () => {
      ringGeo.dispose();
      ringMat.dispose();
    };
  }, [ringGeo, ringMat]);

  const handleTick = useCallback((root: THREE.Group, _asset: unknown, elapsed: number, delta: number) => {
    root.rotation.z += delta * 0.12;
    if (ringRef.current) {
      const pulse = 1 + 0.14 * Math.sin(elapsed * 2.2);
      ringRef.current.scale.setScalar(pulse);
    }
  }, []);

  return (
    <ChapterModelHost
      name="camera_lens"
      modelUrl={MODEL_PATHS.cameraLens}
      position={CAMERA_KEYFRAMES[1].objectPos}
      fallbackColor={COLORS.cyan}
      isActive={isActive}
      reducedMotion={reducedMotion}
      onTick={handleTick}
    >
      <mesh ref={ringRef} geometry={ringGeo} material={ringMat} />
    </ChapterModelHost>
  );
}
