export const CHAPTER_COUNT = 5;

export const COLORS = {
  cyan: '#2EE6FF',
  violet: '#8B5CF6',
  orange: '#FF7A1A',
  bg: '#05060A',
} as const;

export interface CameraKeyframe {
  position: [number, number, number];
  lookAt: [number, number, number];
  objectPos: [number, number, number];
}

// 5 keyframes along a gentle arc: x alternates -2 / 2, z in [6, 9], y in [-0.5, 0.5]
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  {
    position: [-2, -0.5, 8.8],
    lookAt: [-0.6, -0.2, 4.0],
    objectPos: [0.35, -0.2, 3.8],
  },
  {
    position: [2, -0.2, 7.6],
    lookAt: [0.8, 0.0, 2.8],
    objectPos: [-0.15, 0.0, 2.6],
  },
  {
    position: [-2, 0.15, 6.4],
    lookAt: [-0.7, 0.15, 1.6],
    objectPos: [0.25, 0.15, 1.5],
  },
  {
    position: [2, 0.35, 7.4],
    lookAt: [0.7, 0.25, 2.6],
    objectPos: [-0.2, 0.2, 2.4],
  },
  {
    position: [-2, 0.5, 8.6],
    lookAt: [-0.6, 0.35, 3.8],
    objectPos: [0.35, 0.3, 3.6],
  },
];

export const MODEL_PATHS = {
  neuralCore: '/models/neural_core.glb',
  cameraLens: '/models/camera_lens.glb',
  diffusionCloud: '/models/diffusion_cloud.glb',
  robotArm: '/models/robot_arm.glb',
  projectOrbit: '/models/project_orbit.glb',
} as const;

export const DRACO_PATH = '/draco/';
