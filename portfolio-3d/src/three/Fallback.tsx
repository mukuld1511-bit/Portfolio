import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { COLORS } from './constants';

export interface FallbackProps {
  name?: string;
  position?: [number, number, number];
  color?: string;
  scale?: number;
}

export function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export function Fallback({
  name = 'fallback_mesh',
  position = [0, 0, 0],
  color = COLORS.cyan,
  scale = 1,
}: FallbackProps) {
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.85, 1), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity: 0.75,
      }),
    [color],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return (
    <mesh
      name={name}
      position={position}
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
}

export function FallbackImage() {
  return (
    <div className="scene-fallback-img" aria-hidden="true">
      <img src="/fallback/hero.png" alt="" loading="eager" decoding="async" />
    </div>
  );
}
