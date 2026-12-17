export interface ChapterSpecRow {
  label: string;
  value: string;
  led?: 'green' | 'amber';
}

export interface ChapterData {
  id: string;
  code: string;
  title: string;
  body: string;
  specs: ChapterSpecRow[];
  fallbackSrc: string;
  fallbackAlt: string;
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 'ch-01',
    code: '01 / 05',
    title: 'LLMs & Transformers',
    body: 'Fine-tuning and serving language models. Attention, tokenization, RAG pipelines, evaluation.',
    specs: [
      { label: 'STACK', value: 'PyTorch · HF' },
      { label: 'STATUS', value: 'Production', led: 'green' },
      { label: 'UPTIME', value: '—' },
    ],
    fallbackSrc: '/fallback/ch01.png',
    fallbackAlt: 'Voxel server rack unit with blinking status LED column',
  },
  {
    id: 'ch-02',
    code: '02 / 05',
    title: 'Computer Vision',
    body: 'Real-time detection and tracking with OpenCV and deep models. Bounding boxes, segmentation, edge inference.',
    specs: [
      { label: 'STACK', value: 'OpenCV · PyTorch' },
      { label: 'STATUS', value: 'Production', led: 'green' },
      { label: 'INFERENCE', value: '< 33ms' },
    ],
    fallbackSrc: '/fallback/ch02.png',
    fallbackAlt: 'Voxel camera on tripod with blue bounding box overlay',
  },
  {
    id: 'ch-03',
    code: '03 / 05',
    title: 'Image Generation',
    body: 'Diffusion and GAN workflows. Conditioning, LoRA, sampling control, dataset curation.',
    specs: [
      { label: 'STACK', value: 'Diffusers · LoRA' },
      { label: 'STATUS', value: 'Active', led: 'amber' },
      { label: 'SAMPLING', value: '20–30 steps' },
    ],
    fallbackSrc: '/fallback/ch03.png',
    fallbackAlt: 'Voxel easel displaying noise grid resolving to pixels',
  },
  {
    id: 'ch-04',
    code: '04 / 05',
    title: 'Agentic Robotics',
    body: 'Plan-act-observe loops for robots and tool-using agents. Sensor fusion, control, safe execution.',
    specs: [
      { label: 'STACK', value: 'PyTorch · DQN' },
      { label: 'STATUS', value: 'Active', led: 'green' },
      { label: 'LOOP', value: '60 Hz' },
    ],
    fallbackSrc: '/fallback/ch04.png',
    fallbackAlt: 'Voxel articulated robot arm with amber joints',
  },
];
