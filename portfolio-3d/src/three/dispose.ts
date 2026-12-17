import * as THREE from 'three';

export interface LedMaterialEntry {
  material: THREE.MeshStandardMaterial;
  baseIntensity: number;
  nextToggleAt: number;
  lit: boolean;
}

export interface ClonedModelResources {
  root: THREE.Group;
  materials: THREE.Material[];
  leds: LedMaterialEntry[];
}

/**
 * Clones a GLTF scene graph with independent material instances so
 * opacity/emissive animations never mutate shared useGLTF cache entries.
 */
export function cloneSceneWithMaterials(source: THREE.Object3D): ClonedModelResources {
  const root = source.clone(true) as THREE.Group;
  const materials: THREE.Material[] = [];
  const leds: LedMaterialEntry[] = [];
  const seen = new Map<THREE.Material, THREE.Material>();

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const srcMats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const clonedMats = srcMats.map((mat) => {
      const existing = seen.get(mat);
      if (existing) return existing;

      const copy = mat.clone();
      seen.set(mat, copy);
      materials.push(copy);

      const isLed = obj.name.startsWith('LED_') || copy.name.startsWith('LED_');
      if (isLed && copy instanceof THREE.MeshStandardMaterial) {
        const baseIntensity = copy.emissiveIntensity > 0 ? copy.emissiveIntensity : 1.5;
        leds.push({
          material: copy,
          baseIntensity,
          nextToggleAt: 300 + Math.random() * 600,
          lit: true,
        });
      }
      return copy;
    });

    obj.material = Array.isArray(obj.material) ? clonedMats : clonedMats[0];
  });

  return { root, materials, leds };
}

/** Disposes geometries and materials owned by a cloned or local Three.js subtree. */
export function disposeObject3D(
  root: THREE.Object3D | null,
  extraMaterials: THREE.Material[] = [],
): void {
  const disposedMats = new Set<THREE.Material>();

  if (root) {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat && !disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        }
      }
    });
  }

  for (const mat of extraMaterials) {
    if (!disposedMats.has(mat)) {
      disposedMats.add(mat);
      mat.dispose();
    }
  }
}

export function supportsWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}
