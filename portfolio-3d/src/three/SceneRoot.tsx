import { Suspense, useEffect, useMemo, useState, type MutableRefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { CAMERA_KEYFRAMES, DESKTOP_MEDIA_QUERY } from './constants';
import { CameraRig } from './CameraRig';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import { supportsWebGL } from './dispose';
import { useScrollProgress } from './useScrollProgress';
import { LLMServer } from './Chapters/LLMServer';
import { CVCamera } from './Chapters/CVCamera';
import { DiffusionEasel } from './Chapters/DiffusionEasel';
import { RoboticsArm } from './Chapters/RoboticsArm';
import { ProjectsShelf } from './Chapters/ProjectsShelf';

export interface SceneRootProps {
  activeChapter?: number;
  progress?: number;
  progressRef?: MutableRefObject<number>;
  reducedMotion?: boolean;
}

function ServerFloorPlane() {
  const gridHelper = useMemo(() => {
    const grid = new THREE.GridHelper(36, 36, '#232A34', '#181E27');
    const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
    for (const mat of mats) {
      mat.transparent = true;
      mat.opacity = 0.45;
    }
    return grid;
  }, []);

  useEffect(() => {
    return () => {
      gridHelper.geometry.dispose();
      const mats = Array.isArray(gridHelper.material)
        ? gridHelper.material
        : [gridHelper.material];
      for (const m of mats) m.dispose();
    };
  }, [gridHelper]);

  return (
    <group position={[0, -0.5, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <shadowMaterial transparent opacity={0.5} color="#040609" />
      </mesh>
      <primitive object={gridHelper} position={[0, 0.005, 0]} />
    </group>
  );
}

function useDesktopWebGL(): boolean {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(DESKTOP_MEDIA_QUERY).matches && supportsWebGL();
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const update = () => setEnabled(mq.matches && supportsWebGL());
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return enabled;
}

export function SceneRoot(props: SceneRootProps) {
  const desktopWebGL = useDesktopWebGL();
  const scroll = useScrollProgress();

  const activeChapter = props.activeChapter ?? scroll.activeChapter;
  const progress = props.progress ?? scroll.progress;
  const progressRef = props.progressRef ?? scroll.progressRef;
  const reducedMotion = props.reducedMotion ?? scroll.reducedMotion;

  if (!desktopWebGL) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{
          position: CAMERA_KEYFRAMES[0].position,
          fov: 40,
          near: 0.1,
          far: 80,
        }}
        style={{ pointerEvents: 'none', background: 'transparent' }}
      >
        <directionalLight
          color="#E6EDF3"
          intensity={1.0}
          position={[3, 9, 4]}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={1}
          shadow-camera-far={25}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
        />
        <directionalLight color="#58A6FF" intensity={0.3} position={[-6, 3, 4]} />
        <directionalLight color="#58A6FF" intensity={0.3} position={[6, 2, -4]} />

        <ModelErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Environment preset="warehouse" environmentIntensity={0.3} />
          </Suspense>
        </ModelErrorBoundary>

        <CameraRig
          progress={progress}
          progressRef={progressRef}
          reducedMotion={reducedMotion}
        />

        <ServerFloorPlane />

        <LLMServer active={activeChapter === 0} reducedMotion={reducedMotion} />
        <CVCamera active={activeChapter === 1} reducedMotion={reducedMotion} />
        <DiffusionEasel active={activeChapter === 2} reducedMotion={reducedMotion} />
        <RoboticsArm active={activeChapter === 3} reducedMotion={reducedMotion} />
        <ProjectsShelf active={activeChapter === 4} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
