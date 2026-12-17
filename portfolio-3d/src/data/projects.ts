export interface ProjectRow {
  id: string;
  name: string;
  stack: string;
  status: 'shipped' | 'in-progress';
  link: string;
}

export const PROJECTS: ProjectRow[] = [
  {
    id: 'PRJ-01',
    name: 'ESTIME — Stock Market Sentiment Analysis',
    stack: 'FinBERT · FastAPI · n8n · SQLite',
    status: 'shipped',
    link: '[ADD REPO LINK]',
  },
  {
    id: 'PRJ-02',
    name: 'Autonomous Drone Navigation (DQN)',
    stack: 'PyTorch · DQN · Three.js · Azure',
    status: 'shipped',
    link: '[ADD REPO LINK]',
  },
  {
    id: 'PRJ-03',
    name: 'Real Estate Agent RAG System',
    stack: 'Python · SQL · Local RAG · Docker',
    status: 'shipped',
    link: '[ADD REPO LINK]',
  },
  {
    id: 'PRJ-04',
    name: 'MindBloom — Personal Knowledge Graph',
    stack: 'spaCy · NetworkX · scikit-learn · MV3',
    status: 'in-progress',
    link: '[ADD REPO LINK]',
  },
  {
    id: 'PRJ-05',
    name: 'Sovereign On-Premise Agentic Workbench',
    stack: 'Python · Local LLM · Tools · SIH #26117',
    status: 'in-progress',
    link: '[ADD REPO LINK]',
  },
];
