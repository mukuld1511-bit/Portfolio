import { useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES } from './constants';

export interface CameraRigProps {
  progress?: number;
  progressRef?: MutableRefObject<number>;
  reducedMotion?: boolean;
}

const LERP_FACTOR = 0.08;

export function CameraRig({
  progress = 0,
  progressRef,
  reducedMotion = false,
}: CameraRigProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].target));
  const scratchA = useRef(new THREE.Vector3());
  const scratchB = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const raw = progressRef ? progressRef.current : progress;
    const clamped = Math.min(1, Math.max(0, raw));
    const maxIdx = CAMERA_KEYFRAMES.length - 1;
    const scaled = clamped * maxIdx;
    const idx = Math.min(maxIdx - 1, Math.floor(scaled));
    const alpha = scaled - idx;

    const kfA = CAMERA_KEYFRAMES[idx];
    const kfB = CAMERA_KEYFRAMES[idx + 1];

    scratchA.current.set(...kfA.position);
    scratchB.current.set(...kfB.position);
    desiredPos.current.lerpVectors(scratchA.current, scratchB.current, alpha);

    scratchA.current.set(...kfA.target);
    scratchB.current.set(...kfB.target);
    desiredTarget.current.lerpVectors(scratchA.current, scratchB.current, alpha);

    if (reducedMotion) {
      camera.position.copy(desiredPos.current);
      currentTarget.current.copy(desiredTarget.current);
      camera.lookAt(currentTarget.current);
      return;
    }

    const step = 1 - Math.pow(1 - LERP_FACTOR, Math.min(delta, 0.1) * 60);
    camera.position.lerp(desiredPos.current, step);
    currentTarget.current.lerp(desiredTarget.current, step);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
