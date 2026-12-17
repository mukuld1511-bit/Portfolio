import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES } from './constants';
import { useScrollProgress } from './useScrollProgress';

export function CameraRig() {
  const { camera } = useThree();
  const { activeChapter, progressRef, reducedMotion } = useScrollProgress();

  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3(...CAMERA_KEYFRAMES[0].lookAt));

  const { posCurve, lookCurve } = useMemo(() => {
    const posPts = CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.position));
    const lookPts = CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.lookAt));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPts, false, 'catmullrom', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.5),
    };
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;
    const kf = CAMERA_KEYFRAMES[activeChapter] ?? CAMERA_KEYFRAMES[0];
    camera.position.set(...kf.position);
    currentLook.current.set(...kf.lookAt);
    camera.lookAt(currentLook.current);
  }, [activeChapter, camera, reducedMotion]);

  useFrame(() => {
    if (reducedMotion) return;
    const t = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    posCurve.getPointAt(t, desiredPos.current);
    lookCurve.getPointAt(t, desiredLook.current);

    camera.position.lerp(desiredPos.current, 0.08);
    currentLook.current.lerp(desiredLook.current, 0.08);
    camera.lookAt(currentLook.current);
  });

  return null;
}
