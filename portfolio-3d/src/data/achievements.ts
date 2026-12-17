export type AchievementType =
  | 'patent'
  | 'paper'
  | 'project'
  | 'hackathon'
  | 'experience';

export interface AchievementItem {
  id: string;
  type: AchievementType;
  title: string;
  detail: string;
  year: number;
  roomId: string | null;
  link: string | null;
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-patent',
    type: 'patent',
    title: 'VR-based industrial safety training simulator',
    detail: 'Indian Patent Office App No. 202511131985 (co-inventor)',
    year: 2025,
    roomId: 'R-101',
    link: null,
  },
  {
    id: 'ach-paper',
    type: 'paper',
    title: 'ICCIMMR 2026 paper',
    detail: 'Co-author with Ms. Parul Gupta and Rohit',
    year: 2026,
    roomId: null,
    link: '[ADD PAPER LINK]',
  },
  {
    id: 'ach-swaptech',
    type: 'experience',
    title: 'AI & Automation Engineer Intern',
    detail: 'Swaptech Technology',
    year: 2025,
    roomId: null,
    link: null,
  },
  {
    id: 'ach-maxpower',
    type: 'experience',
    title: 'Freelance AI Automation Engineer',
    detail: 'Max Power Nutrition',
    year: 2025,
    roomId: null,
    link: null,
  },
  {
    id: 'ach-applied-ai',
    type: 'project',
    title: 'Applied AI portfolio',
    detail: 'LLMs, CV, diffusion, agentic robotics',
    year: 2026,
    roomId: null,
    link: null,
  },
  {
    id: 'ach-sih',
    type: 'hackathon',
    title: 'Smart India Hackathon 2026, project #26117',
    detail: 'Sovereign On-Premise Agentic AI Workbench for MRPL',
    year: 2026,
    roomId: 'R-103',
    link: null,
  },
];
