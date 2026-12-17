import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import type * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { COLORS } from './constants';
import { Fallback, FallbackImage, supportsWebGL } from './Fallback';
import { ParticleField } from './ParticleField';
import { useScrollProgress } from './useScrollProgress';
import { CameraLens } from './Chapters/CameraLens';
import { DiffusionCloud } from './Chapters/DiffusionCloud';
import { NeuralCore } from './Chapters/NeuralCore';
import { ProjectOrbit } from './Chapters/ProjectOrbit';
import { RobotArm } from './Chapters/RobotArm';
import '../styles/scene.css';

function useViewportState() {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [hasWebGL, setHasWebGL] = useState<boolean>(() => supportsWebGL());
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  useEffect(() => {
    setHasWebGL(supportsWebGL());
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    const onVisibility = () => setIsVisible(!document.hidden);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return { isDesktop, hasWebGL, isVisible };
}

export function SceneRoot() {
  const { progress, activeChapter, reducedMotion } = useScrollProgress();
  const { isDesktop, hasWebGL, isVisible } = useViewportState();
  const glRef = useRef<THREE.WebGLRenderer | null>(null);

  const showDebug =
    typeof window !== 'undefined' &&
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('debug') === '1';

  useEffect(() => {
    return () => {
      glRef.current?.dispose();
      glRef.current = null;
    };
  }, []);

  if (!hasWebGL) {
    return <FallbackImage />;
  }

  return (
    <>
      <div className="scene-root" aria-hidden="true">
        <Canvas
          dpr={[1, 1.75]}
          frameloop={isVisible ? 'always' : 'demand'}
          camera={{ fov: 45, position: [0, 0, 8] }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            glRef.current = gl;
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 5]} intensity={1.1} color="#E8ECF5" />
          <pointLight position={[-4, -2, 3]} intensity={0.8} color={COLORS.cyan} />
          <pointLight position={[4, 2, -2]} intensity={0.6} color={COLORS.violet} />

          <Suspense fallback={null}>
            {isDesktop ? (
              <>
                <CameraRig />
                <ParticleField reducedMotion={reducedMotion} />
                <NeuralCore activeChapter={activeChapter} reducedMotion={reducedMotion} />
                <CameraLens activeChapter={activeChapter} reducedMotion={reducedMotion} />
                <DiffusionCloud activeChapter={activeChapter} reducedMotion={reducedMotion} />
                <RobotArm activeChapter={activeChapter} reducedMotion={reducedMotion} />
                <ProjectOrbit activeChapter={activeChapter} reducedMotion={reducedMotion} />
                <EffectComposer multisampling={0}>
                  <Bloom intensity={0.6} luminanceThreshold={0.2} mipmapBlur />
                </EffectComposer>
              </>
            ) : (
              <Fallback name="mobile_fallback" position={[0, 0, 2]} color={COLORS.cyan} />
            )}
          </Suspense>
        </Canvas>
      </div>

      {showDebug && (
        <div className="scene-debug" aria-live="off">
          progress: {progress.toFixed(3)} | chapter: {activeChapter}
        </div>
      )}
    </>
  );
}

export default SceneRoot;
