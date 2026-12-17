import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DRACO_PATH, type Vec3 } from '../constants';
import { ModelErrorBoundary } from '../ModelErrorBoundary';
import { cloneSceneWithMaterials, disposeObject3D } from '../dispose';

export interface VoxelModelProps {
  url: string;
  position: Vec3;
  active: boolean;
  reducedMotion?: boolean;
  rotationY?: number;
}

interface VoxelModelInnerProps extends VoxelModelProps {}

function VoxelModelInner({
  url,
  position,
  active,
  reducedMotion = false,
  rotationY = 0,
}: VoxelModelInnerProps) {
  const gltf = useGLTF(url, DRACO_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const opacityRef = useRef<number>(active ? 1 : 0.15);
  const scaleRef = useRef<number>(active ? 1 : 0.92);

  const cloned = useMemo(() => cloneSceneWithMaterials(gltf.scene), [gltf.scene]);

  useEffect(() => {
    return () => {
      disposeObject3D(cloned.root, cloned.materials);
    };
  }, [cloned]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    // ~0.85s crossfade settle time (98% at 0.87s with rate 4.5)
    const fadeFactor = 1 - Math.exp(-dt * 4.5);

    const targetOpacity = active ? 1 : 0.15;
    const targetScale = active ? 1 : 0.92;

    opacityRef.current += (targetOpacity - opacityRef.current) * fadeFactor;
    scaleRef.current += (targetScale - scaleRef.current) * fadeFactor;

    if (groupRef.current) {
      groupRef.current.scale.setScalar(scaleRef.current);
    }

    const op = opacityRef.current;
    const isTranslucent = op < 0.995;
    for (const mat of cloned.materials) {
      mat.opacity = op;
      mat.transparent = isTranslucent;
      mat.depthWrite = !isTranslucent;
    }

    const nowMs = state.clock.elapsedTime * 1000;
    for (const led of cloned.leds) {
      if (reducedMotion || !active) {
        led.lit = true;
        led.material.emissiveIntensity = led.baseIntensity * op;
        continue;
      }
      if (nowMs >= led.nextToggleAt) {
        led.lit = !led.lit;
        led.nextToggleAt = nowMs + 300 + Math.random() * 600;
      }
      led.material.emissiveIntensity = (led.lit ? led.baseIntensity : 0.18) * op;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      <primitive object={cloned.root} />
    </group>
  );
}

export function VoxelModel(props: VoxelModelProps) {
  return (
    <ModelErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <VoxelModelInner {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
