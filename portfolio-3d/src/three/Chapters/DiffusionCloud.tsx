import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, COLORS, MODEL_PATHS } from '../constants';
import { ChapterComponentProps, ChapterModelHost, ClonedAsset } from './ChapterLoader';

export function DiffusionCloud({ activeChapter, reducedMotion = false }: ChapterComponentProps) {
  const isActive = activeChapter === 2;
  const resolveRef = useRef({ scale: isActive ? 1.0 : 1.4 });
  const prevActive = useRef(isActive);

  useEffect(() => {
    if (reducedMotion) {
      resolveRef.current.scale = 1.0;
      return;
    }
    if (isActive && !prevActive.current) {
      resolveRef.current.scale = 1.4;
      const tw = gsap.to(resolveRef.current, {
        scale: 1.0,
        duration: 0.9,
        ease: 'power2.out',
      });
      prevActive.current = isActive;
      return () => {
        tw.kill();
      };
    }
    prevActive.current = isActive;
    return undefined;
  }, [isActive, reducedMotion]);

  const handleTick = useCallback((root: THREE.Group, _asset: ClonedAsset) => {
    root.scale.setScalar(resolveRef.current.scale);
  }, []);

  return (
    <ChapterModelHost
      name="diffusion_cloud"
      modelUrl={MODEL_PATHS.diffusionCloud}
      position={CAMERA_KEYFRAMES[2].objectPos}
      fallbackColor={COLORS.orange}
      isActive={isActive}
      reducedMotion={reducedMotion}
      onTick={handleTick}
    />
  );
}
