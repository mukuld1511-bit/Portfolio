export interface ZoneItem {
  title: string;
  meta: string;
  detail: string;
  stack: string[];
}

export interface WorldZone {
  id: string;
  code: string;
  name: string;
  short: string;
  tagline: string;
  position: [number, number, number];
  standPoint: [number, number];
  triggerRadius: number;
  collideRadius: number;
  accent: string;
  modelUrl?: string;
  modelScale?: number;
  modelOffset?: [number, number, number];
  modelRotY?: number;
  items: ZoneItem[];
  links?: { label: string; href: string }[];
}

export const WORLD_BOUND = 23;

export const WORLD_ZONES: WorldZone[] = [
  {
    id: 'about',
    code: 'HUB',
    name: 'Mukul Dhankhar — Central Plaza',
    short: 'ABOUT MUKUL',
    tagline: 'AI/ML Engineer · Computer Vision, LLMs & Intelligent Systems · Delhi, India',
    position: [0, 0, 0],
    standPoint: [0, 3.2],
    triggerRadius: 4.5,
    collideRadius: 1.4,
    accent: '#2EE6FF',
    items: [
      {
        title: 'Identity & Education',
        meta: 'B.Tech CSE (AI/ML) · PIET Panipat (2024–2028)',
        detail: 'AI/ML engineer shipping RAG pipelines, FinBERT automation, deep reinforcement learning, and spatial systems end-to-end.',
        stack: ['Python', 'PyTorch', 'TypeScript', 'Docker', 'AWS / Azure'],
      },
      {
        title: 'Swaptech Technology — AI & Automation Intern',
        meta: 'Mar 2026 – May 2026 · Pune (Hybrid)',
        detail: 'Engineered AI-driven automation workflows, model inference integrations, and backend process pipelines.',
        stack: ['FastAPI', 'n8n', 'LLMs', 'Automation'],
      },
      {
        title: 'Max Power Nutrition — Freelance AI Automation',
        meta: '2025 · Production Delivery',
        detail: 'Built and shipped automated AI workflows and data integrations for business operations.',
        stack: ['Python', 'APIs', 'Workflow Automation'],
      },
    ],
  },
  {
    id: 'llm',
    code: '01',
    name: 'LLMs, RAG & FinBERT Lab',
    short: 'LLMs & RAG',
    tagline: 'Fine-tuned transformers, local SQL RAG (<100ms), and scheduled n8n pipelines.',
    position: [-13, 0, -11],
    standPoint: [-10.2, -8.2],
    triggerRadius: 4.6,
    collideRadius: 2.1,
    accent: '#3FB950',
    modelUrl: '/models/neural_core.glb',
    modelScale: 1.55,
    modelOffset: [0, 0.15, 0],
    modelRotY: 0.65,
    items: [
      {
        title: 'ESTIME — Stock Market Sentiment Analysis',
        meta: 'Feb 2026 – Mar 2026 · 85%+ Accuracy · <2s Latency',
        detail: 'Daily n8n news scraper → FastAPI FinBERT inference on 50+ equities → SQLite + Slack/email alerts to 50+ subscribers.',
        stack: ['Python', 'FinBERT', 'n8n', 'FastAPI', 'React', 'SQLite'],
      },
      {
        title: 'Real Estate Agent RAG System',
        meta: 'Jun 2026 – Jul 2026 · <100ms · 100+ Properties',
        detail: 'Zero-external-LLM local RAG using pure SQL keyword indexing, multi-factor ranking, and ROI/cap-rate forecasting in Docker.',
        stack: ['Python', 'SQL', 'Local RAG', 'Docker'],
      },
      {
        title: 'Sovereign On-Premise Agentic AI Workbench',
        meta: 'Smart India Hackathon 2026 · Project #26117 (MRPL)',
        detail: 'On-premise multi-tool agentic workbench designed for secure enterprise operations.',
        stack: ['Local LLMs', 'Tool Calling', 'Python'],
      },
    ],
  },
  {
    id: 'cv',
    code: '02',
    name: 'Computer Vision & Spatial Bay',
    short: 'VISION LAB',
    tagline: 'Real-time detection, tracking, segmentation, and edge inference.',
    position: [13, 0, -11],
    standPoint: [10.2, -8.2],
    triggerRadius: 4.6,
    collideRadius: 2.1,
    accent: '#2EE6FF',
    modelUrl: '/models/camera_lens.glb',
    modelScale: 1.55,
    modelOffset: [0, 0.15, 0],
    modelRotY: -0.65,
    items: [
      {
        title: 'Real-Time Detection & Edge Inference',
        meta: 'OpenCV · YOLO · PyTorch',
        detail: 'Low-latency bounding-box detection, object tracking, and segmentation pipelines tuned for edge devices.',
        stack: ['OpenCV', 'YOLO', 'PyTorch', 'Python'],
      },
      {
        title: 'Spatial Overlay (CV + AR Anchors)',
        meta: 'Field Bay R-102 · In Progress',
        detail: 'Ties real-time camera detection outputs directly to spatial 3D anchors in physical space.',
        stack: ['OpenCV', 'ARCore', 'YOLO', 'Python'],
      },
    ],
  },
  {
    id: 'gen',
    code: '03',
    name: 'Diffusion & Knowledge Studio',
    short: 'DIFFUSION & KG',
    tagline: 'Diffusion/LoRA workflows and spaCy + NetworkX personal knowledge graphs.',
    position: [15.5, 0, 3.5],
    standPoint: [12.0, 3.5],
    triggerRadius: 4.6,
    collideRadius: 2.1,
    accent: '#FF7A1A',
    modelUrl: '/models/diffusion_cloud.glb',
    modelScale: 1.55,
    modelOffset: [0, 0.15, 0],
    modelRotY: -1.45,
    items: [
      {
        title: 'Diffusion & GAN Conditioning Workflows',
        meta: 'LoRA · Sampling Control · Dataset Curation',
        detail: 'Controlled image generation pipelines using LoRA adapters, custom conditioning, and curated datasets.',
        stack: ['Diffusers', 'LoRA', 'PyTorch', 'GANs'],
      },
      {
        title: 'MindBloom — Personal Knowledge Graph',
        meta: 'Aug 2026 – Present · 3x Longer Retention',
        detail: 'Chrome MV3 extension extracting concepts with spaCy NER/TextRank into NetworkX graphs + logistic regression SM-2 scheduling.',
        stack: ['spaCy', 'NetworkX', 'scikit-learn', 'Manifest V3'],
      },
    ],
  },
  {
    id: 'robotics',
    code: '04',
    name: 'Autonomous Robotics & DRL Arena',
    short: 'ROBOTICS & DQN',
    tagline: 'Plan-act-observe agent loops and Deep Q-Network 3D flight navigation.',
    position: [10, 0, 15],
    standPoint: [8.0, 11.8],
    triggerRadius: 4.6,
    collideRadius: 2.1,
    accent: '#FF7A1A',
    modelUrl: '/models/robot_arm.glb',
    modelScale: 1.55,
    modelOffset: [0, 0.15, 0],
    modelRotY: -2.3,
    items: [
      {
        title: 'Autonomous Drone Navigation (DQN)',
        meta: 'Apr 2026 – May 2026 · 95%+ Success by Ep 5000 · 60+ FPS',
        detail: 'Deep Q-Network trained over 10,000+ episodes with shaped rewards in a Three.js & Plotly physics simulator on Azure + Vercel.',
        stack: ['PyTorch', 'DQN', 'Three.js', 'Plotly', 'Azure'],
      },
      {
        title: 'Plan-Act-Observe Tool-Using Agents',
        meta: 'Sensor Fusion · Safe Execution',
        detail: 'Closed-loop agent controllers pairing observation state vectors with deterministic tool execution and guardrails.',
        stack: ['Python', 'RL Control', 'Tool Loops'],
      },
    ],
  },
  {
    id: 'hall',
    code: '05',
    name: 'Patents, Hall of Fame & Contact',
    short: 'HALL & CONTACT',
    tagline: 'Indian Patent #202511131985, ICCIMMR 2026 Paper, and direct contact.',
    position: [-11.5, 0, 14],
    standPoint: [-9.0, 11.0],
    triggerRadius: 5.0,
    collideRadius: 2.4,
    accent: '#8B5CF6',
    modelUrl: '/models/project_orbit.glb',
    modelScale: 1.55,
    modelOffset: [0, 0.15, 0],
    modelRotY: 2.25,
    items: [
      {
        title: 'Indian Patent No. 202511131985 (Co-inventor)',
        meta: 'VR-Based Industrial Safety Training Simulator · 2025',
        detail: 'Multi-scenario VR hazard recognition and plant-floor safety simulator developed with Unity, C#, and Blender.',
        stack: ['Unity', 'C#', 'VR', 'Blender'],
      },
      {
        title: 'ICCIMMR 2026 Research Paper',
        meta: 'Co-author with Ms. Parul Gupta and Rohit · 2026',
        detail: 'Research on AR-RAG Integration for Educational Platforms.',
        stack: ['AR-RAG', 'Research', 'ICCIMMR 2026'],
      },
      {
        title: 'Direct Contact & Profiles',
        meta: 'mukuld1511@gmail.com · +91 9599207082 · Delhi, India',
        detail: 'Open to AI/ML engineering roles, agentic workflow systems, computer vision, and interactive 3D engineering.',
        stack: ['Email', 'GitHub', 'Available'],
      },
    ],
    links: [
      { label: 'Email: mukuld1511@gmail.com', href: 'mailto:mukuld1511@gmail.com' },
      { label: 'GitHub: mukuld1511-bit', href: 'https://github.com/mukuld1511-bit' },
    ],
  },
];
