import { useCallback, useRef } from 'react';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, COLORS, MODEL_PATHS } from '../constants';
import { ChapterComponentProps, ChapterModelHost, ClonedAsset } from './ChapterLoader';

export function RobotArm({ activeChapter, reducedMotion = false }: ChapterComponentProps) {
  const isActive = activeChapter === 3;
  const jointsRef = useRef<THREE.Object3D[]>([]);

  const handleReady = useCallback((asset: ClonedAsset) => {
    const joints: THREE.Object3D[] = [];
    asset.scene.traverse((obj) => {
      if (obj !== asset.scene && obj.children.length > 0) {
        joints.push(obj);
      } else if ((obj as THREE.Mesh).isMesh && joints.length < 3) {
        joints.push(obj);
      }
    });
    jointsRef.current = joints.slice(0, 4);
  }, []);

  const handleTick = useCallback((_root: THREE.Group, _asset: ClonedAsset, elapsed: number) => {
    jointsRef.current.forEach((joint, idx) => {
      joint.rotation.z = Math.sin(elapsed * 1.4 + idx * 0.9) * 0.1;
    });
  }, []);

  return (
    <ChapterModelHost
      name="robot_arm"
      modelUrl={MODEL_PATHS.robotArm}
      position={CAMERA_KEYFRAMES[3].objectPos}
      fallbackColor={COLORS.orange}
      isActive={isActive}
      reducedMotion={reducedMotion}
      onAssetReady={handleReady}
      onTick={handleTick}
    />
  );
}
