export interface FieldRoom {
  id: string;
  code: string;
  name: string;
  domain: string;
  summary: string;
  stack: string[];
  status: 'shipped' | 'in-progress';
  highlights: string[];
  link: string | null;
  diorama: string;
  modelUrl: string;
  gridPos: [number, number, number];
}

export const FIELD_ROOMS: FieldRoom[] = [
  {
    id: 'r-101',
    code: 'R-101',
    name: 'Safety Training Lab',
    domain: 'AR/VR Industrial Training',
    summary: 'VR scenarios for hazard recognition on a plant floor.',
    stack: ['Unity', 'C#', 'VR', 'Blender'],
    status: 'shipped',
    highlights: [
      'Co-inventor, Indian Patent Office App No. 202511131985',
      'Built multi-scenario hazard training flow',
    ],
    link: null,
    diorama: 'factory floor, machine, amber hazard markers, VR headset stand, progress board',
    modelUrl: '/models/fieldoffice/room_101_safety.glb',
    gridPos: [-2.2, 0, -2.0],
  },
  {
    id: 'r-102',
    code: 'R-102',
    name: 'Spatial Overlay',
    domain: 'Computer Vision + AR',
    summary: 'Camera-based overlays that tag detected objects in real space.',
    stack: ['OpenCV', 'ARCore', 'Python', 'YOLO'],
    status: 'in-progress',
    highlights: ['Ties detection output to AR anchors'],
    link: '[ADD REPO LINK]',
    diorama: 'phone on stand, cyan bounding box above small object, detection grid',
    modelUrl: '/models/fieldoffice/room_102_spatial.glb',
    gridPos: [2.2, 0, -2.0],
  },
  {
    id: 'r-103',
    code: 'R-103',
    name: 'Digital Twin Bay',
    domain: 'Simulation + Monitoring',
    summary: 'Simulated facility view with live status per zone.',
    stack: ['Three.js', 'WebSocket', 'Python'],
    status: 'in-progress',
    highlights: ['Pairs with agentic workbench for alerts'],
    link: '[ADD REPO LINK]',
    diorama: 'voxel facility, 6 zones, LED per zone, monitor wall',
    modelUrl: '/models/fieldoffice/room_103_twin.glb',
    gridPos: [-2.2, 0, 2.0],
  },
  {
    id: 'r-104',
    code: 'R-104',
    name: 'Training Interface',
    domain: 'XR UX + Interaction',
    summary: 'Step-based training flow with progress and assessment.',
    stack: ['React', 'Unity UI', 'Figma'],
    status: 'shipped',
    highlights: ['Used across safety simulator scenarios'],
    link: null,
    diorama: 'large UI panel, step indicators, quiz card, progress bar, tablet',
    modelUrl: '/models/fieldoffice/room_104_training.glb',
    gridPos: [2.2, 0, 2.0],
  },
];
