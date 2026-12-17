import { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import type * as THREE from 'three';
import { FallbackImage, supportsWebGL } from '../three/Fallback';
import { navigatePlayerTo } from './gameState';
import { PlayerController } from './PlayerController';
import { ThirdPersonCamera } from './ThirdPersonCamera';
import { WorldEnvironment } from './WorldEnvironment';
import { WorldZones } from './WorldZones';

export interface GameCanvasProps {
  activeZoneId: string | null;
  discoveredIds: Set<string>;
  modalOpen: boolean;
  onActiveZoneChange: (zoneId: string | null) => void;
  onInspectZone: (zoneId: string) => void;
}

export function GameCanvas({
  activeZoneId,
  discoveredIds,
  modalOpen,
  onActiveZoneChange,
  onInspectZone,
}: GameCanvasProps) {
  const [hasWebGL, setHasWebGL] = useState<boolean>(() => supportsWebGL());
  const glRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    setHasWebGL(supportsWebGL());
    return () => {
      glRef.current?.dispose();
      glRef.current = null;
    };
  }, []);

  if (!hasWebGL) {
    return <FallbackImage />;
  }

  return (
    <div className="game-canvas-wrap">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 48, position: [0, 5.2, 11.5], near: 0.1, far: 140 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          glRef.current = gl;
        }}
      >
        <color attach="background" args={['#070A10']} />
        <fog attach="fog" args={['#070A10', 22, 58]} />

        <ambientLight intensity={0.62} color="#CBD5E1" />
        <hemisphereLight args={['#93C5FD', '#0F172A', 0.45]} />
        <directionalLight
          position={[14, 22, 14]}
          intensity={1.35}
          color="#F8FAFC"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={2}
          shadow-camera-far={70}
          shadow-camera-left={-28}
          shadow-camera-right={28}
          shadow-camera-top={28}
          shadow-camera-bottom={-28}
        />
        <pointLight position={[-12, 6, -12]} intensity={14} distance={28} color="#3FB950" />
        <pointLight position={[14, 6, 4]} intensity={14} distance={28} color="#FF7A1A" />

        <ThirdPersonCamera />
        <WorldEnvironment onGroundClick={navigatePlayerTo} />
        <WorldZones
          activeZoneId={activeZoneId}
          discoveredIds={discoveredIds}
          onInspectZone={onInspectZone}
        />
        <PlayerController
          disabled={modalOpen}
          onActiveZoneChange={onActiveZoneChange}
        />
      </Canvas>
    </div>
  );
}
