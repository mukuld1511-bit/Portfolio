import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { DRACO_PATH } from '../constants';
import { Fallback } from '../Fallback';

export interface ChapterComponentProps {
  activeChapter: number;
  reducedMotion?: boolean;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

export class ChapterErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export interface ClonedAsset {
  scene: THREE.Group;
  materials: THREE.Material[];
}

export function useClonedGltf(url: string): ClonedAsset {
  const gltf = useGLTF(url, DRACO_PATH);
  const asset = useMemo<ClonedAsset>(() => {
    const cloned = gltf.scene.clone(true);
    const materials: THREE.Material[] = [];

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const norm = 2.0 / maxDim;
    cloned.scale.setScalar(norm);
    cloned.position.set(-center.x * norm, -center.y * norm, -center.z * norm);

    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const next = list.map((m) => {
        const c = m.clone();
        c.transparent = true;
        c.opacity = 1;
        c.userData.baseEmissiveIntensity = (c as THREE.MeshStandardMaterial).emissiveIntensity ?? 1;
        materials.push(c);
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? next : next[0];
    });

    return { scene: cloned, materials };
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      asset.materials.forEach((m) => m.dispose());
    };
  }, [asset]);

  return asset;
}

export interface ChapterShellProps {
  name: string;
  modelUrl: string;
  position: [number, number, number];
  fallbackColor: string;
  isActive: boolean;
  reducedMotion: boolean;
  onAssetReady?: (asset: ClonedAsset) => void;
  onTick?: (root: THREE.Group, asset: ClonedAsset, elapsed: number, delta: number) => void;
  children?: ReactNode;
}

function LoadedStage({
  name,
  modelUrl,
  position,
  isActive,
  reducedMotion,
  onAssetReady,
  onTick,
  children,
}: Omit<ChapterShellProps, 'fallbackColor'>) {
  const rootRef = useRef<THREE.Group>(null);
  const animRef = useRef<THREE.Group>(null);
  const asset = useClonedGltf(modelUrl);
  const opacityState = useRef({ value: isActive ? 1 : 0.15 });

  useEffect(() => {
    onAssetReady?.(asset);
  }, [asset, onAssetReady]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targetScale = isActive ? 1 : 0.7;
    const targetOpacity = isActive ? 1 : 0.15;

    if (reducedMotion) {
      root.scale.setScalar(targetScale);
      opacityState.current.value = targetOpacity;
      asset.materials.forEach((m) => {
        m.opacity = targetOpacity;
      });
      return;
    }

    const sTween = gsap.to(root.scale, {
      x: targetScale,
      y: targetScale,
      z: targetScale,
      duration: 0.8,
      ease: 'power2.out',
    });
    const oTween = gsap.to(opacityState.current, {
      value: targetOpacity,
      duration: 0.8,
      ease: 'power2.out',
      onUpdate: () => {
        asset.materials.forEach((m) => {
          m.opacity = opacityState.current.value;
        });
      },
    });
    return () => {
      sTween.kill();
      oTween.kill();
    };
  }, [asset, isActive, reducedMotion]);

  useFrame((state, delta) => {
    const anim = animRef.current;
    if (!anim || reducedMotion) return;
    anim.rotation.y += delta * 0.15;
    onTick?.(anim, asset, state.clock.elapsedTime, delta);
  });

  return (
    <group ref={rootRef} name={name} position={position} scale={isActive ? 1 : 0.7}>
      <group ref={animRef}>
        <primitive object={asset.scene} />
        {children}
      </group>
    </group>
  );
}

export function ChapterModelHost(props: ChapterShellProps) {
  const fb = (
    <Fallback
      name={props.name}
      position={props.position}
      color={props.fallbackColor}
      scale={props.isActive ? 1 : 0.7}
    />
  );

  return (
    <ChapterErrorBoundary fallback={fb}>
      <Suspense fallback={fb}>
        <LoadedStage {...props} />
      </Suspense>
    </ChapterErrorBoundary>
  );
}
