import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime } from './gameState';

export function ThirdPersonCamera() {
  const { camera, gl } = useThree();
  const orbitRef = useRef({ yaw: 0, pitch: 0.44, dist: 9.2, dragging: false, lastX: 0, lastY: 0 });
  const targetVec = useRef(new THREE.Vector3());
  const desiredCam = useRef(new THREE.Vector3());

  useEffect(() => {
    const dom = gl.domElement;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.yaw -= dx * 0.006;
      orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + dy * 0.004, 0.2, 1.05);
    };
    const onUp = () => {
      orbitRef.current.dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      orbitRef.current.dist = THREE.MathUtils.clamp(orbitRef.current.dist + e.deltaY * 0.005, 5.2, 16.5);
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame(() => {
    const { yaw, pitch, dist } = orbitRef.current;
    playerRuntime.cameraYaw = yaw;

    const horiz = Math.cos(pitch) * dist;
    const vert = Math.sin(pitch) * dist;
    desiredCam.current.set(
      playerRuntime.x + Math.sin(yaw) * horiz,
      1.35 + vert,
      playerRuntime.z + Math.cos(yaw) * horiz,
    );
    camera.position.lerp(desiredCam.current, 0.1);

    targetVec.current.set(playerRuntime.x, 1.25, playerRuntime.z);
    camera.lookAt(targetVec.current);
  });

  return null;
}
