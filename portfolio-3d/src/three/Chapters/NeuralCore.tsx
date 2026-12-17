import { useCallback, useRef } from 'react';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, COLORS, MODEL_PATHS } from '../constants';
import { ChapterComponentProps, ChapterModelHost, ClonedAsset } from './ChapterLoader';

export function NeuralCore({ activeChapter, reducedMotion = false }: ChapterComponentProps) {
  const isActive = activeChapter === 0;
  const pulseRef = useRef<THREE.Group>(null);

  const handleTick = useCallback((root: THREE.Group, asset: ClonedAsset, elapsed: number) => {
    const s = 1 + 0.1 * Math.sin((elapsed * Math.PI * 2) / 3);
    root.scale.setScalar(s);

    const emissiveFactor = 0.85 + 0.35 * Math.sin((elapsed * Math.PI * 2) / 3);
    for (const mat of asset.materials) {
      const std = mat as THREE.MeshStandardMaterial;
      if (std.emissiveIntensity > 0) {
        const base = (mat.userData.baseEmissiveIntensity as number) || 1;
        std.emissiveIntensity = base * emissiveFactor;
      }
    }
    if (pulseRef.current) pulseRef.current.rotation.z = elapsed * 0.08;
  }, []);

  return (
    <group ref={pulseRef}>
      <ChapterModelHost
        name="neural_core"
        modelUrl={MODEL_PATHS.neuralCore}
        position={CAMERA_KEYFRAMES[0].objectPos}
        fallbackColor={COLORS.cyan}
        isActive={isActive}
        reducedMotion={reducedMotion}
        onTick={handleTick}
      />
    </group>
  );
}
