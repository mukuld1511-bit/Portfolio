export type Vec3 = [number, number, number];

export interface CameraKeyframe {
  position: Vec3;
  target: Vec3;
}

export const CHAPTER_POSITIONS: readonly Vec3[] = [
  [0.8, -0.45, 0.0],
  [0.9, -0.45, -0.6],
  [0.7, -0.45, -1.2],
  [0.9, -0.45, -1.8],
  [0.8, -0.45, -2.4],
];

// Gentle arc across the 5 chapters: x alternates -2 / 2, z in 6..9, y in -0.5..0.5
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  { position: [-2, 0.4, 8.4], target: [-0.2, 0.1, 0.0] },
  { position: [2, -0.3, 7.2], target: [-0.1, 0.0, -0.6] },
  { position: [-2, 0.5, 6.4], target: [-0.2, 0.1, -1.2] },
  { position: [2, -0.5, 7.6], target: [-0.1, 0.0, -1.8] },
  { position: [-2, 0.2, 8.8], target: [-0.2, 0.1, -2.4] },
];

export const CHAPTER_MODEL_URLS = {
  llm: '/models/neural_core.glb',
  cv: '/models/camera_lens.glb',
  diffusion: '/models/diffusion_cloud.glb',
  robotics: '/models/robot_arm.glb',
  projects: '/models/project_orbit.glb',
} as const;

export const FIELD_OFFICE_MODELS = {
  shell: '/models/fieldoffice/building_shell.glb',
  hallWall: '/models/fieldoffice/hall_wall.glb',
  plaque: '/models/fieldoffice/plaque.glb',
  trophy: '/models/fieldoffice/trophy.glb',
} as const;

export const OVERHEAD_CAM_START: CameraKeyframe = {
  position: [0, 12.5, 13.5],
  target: [0, 0.2, -0.4],
};

export const OVERHEAD_CAM_END: CameraKeyframe = {
  position: [5.4, 6.6, 7.4],
  target: [0, 0.2, -0.4],
};

export const DRACO_PATH = '/draco/';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';
