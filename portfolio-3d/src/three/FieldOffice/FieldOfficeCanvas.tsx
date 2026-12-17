import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { OVERHEAD_CAM_START, REDUCED_MOTION_QUERY } from '../constants';
import { ModelErrorBoundary } from '../ModelErrorBoundary';
import { supportsWebGL } from '../dispose';
import { FieldOffice3D } from './FieldOffice3D';

export interface FieldOfficeCanvasProps {
  selectedRoomId?: string | null;
  hoveredRoomId?: string | null;
  onSelectRoom?: (roomId: string | null) => void;
  onHoverRoom?: (roomId: string | null) => void;
  reducedMotion?: boolean;
  className?: string;
}

export function FieldOfficeCanvas({
  selectedRoomId: controlledSelected,
  hoveredRoomId: controlledHovered,
  onSelectRoom,
  onHoverRoom,
  reducedMotion: reducedMotionProp,
  className = '',
}: FieldOfficeCanvasProps) {
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const [internalHovered, setInternalHovered] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof reducedMotionProp === 'boolean') return reducedMotionProp;
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  });

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const hasWebGL = supportsWebGL();

  useEffect(() => {
    if (typeof reducedMotionProp === 'boolean') {
      setReducedMotion(reducedMotionProp);
      return;
    }
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [reducedMotionProp]);

  const selectedRoomId =
    controlledSelected !== undefined ? controlledSelected : internalSelected;
  const hoveredRoomId =
    controlledHovered !== undefined ? controlledHovered : internalHovered;

  const handleSelect = (id: string | null) => {
    if (controlledSelected === undefined) setInternalSelected(id);
    onSelectRoom?.(id);
  };

  const handleHover = (id: string | null) => {
    if (controlledHovered === undefined) setInternalHovered(id);
    onHoverRoom?.(id);
  };

  if (!hasWebGL) return null;

  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 380 }}
    >
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        camera={{
          position: OVERHEAD_CAM_START.position,
          fov: 40,
          near: 0.1,
          far: 80,
        }}
        onPointerMissed={() => handleSelect(null)}
        style={{ background: 'transparent' }}
      >
        <directionalLight
          color="#E6EDF3"
          intensity={1.0}
          position={[5, 11, 6]}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        <directionalLight color="#58A6FF" intensity={0.3} position={[-6, 4, 4]} />
        <directionalLight color="#58A6FF" intensity={0.3} position={[6, 3, -5]} />

        <ModelErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <Environment preset="warehouse" environmentIntensity={0.3} />
          </Suspense>
        </ModelErrorBoundary>

        <OrbitControls
          ref={controlsRef}
          enableDamping={!reducedMotion}
          dampingFactor={0.08}
          enablePan={false}
          minDistance={3}
          maxDistance={18}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2 - 0.1}
        />

        <FieldOffice3D
          selectedRoomId={selectedRoomId}
          hoveredRoomId={hoveredRoomId}
          onSelectRoom={handleSelect}
          onHoverRoom={handleHover}
          controlsRef={controlsRef}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
