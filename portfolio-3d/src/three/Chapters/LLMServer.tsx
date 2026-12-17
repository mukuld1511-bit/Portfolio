import { CHAPTER_MODEL_URLS, CHAPTER_POSITIONS } from '../constants';
import { VoxelModel } from './VoxelModel';

export interface ChapterModelProps {
  active: boolean;
  reducedMotion?: boolean;
}

export function LLMServer({ active, reducedMotion }: ChapterModelProps) {
  return (
    <VoxelModel
      url={CHAPTER_MODEL_URLS.llm}
      position={CHAPTER_POSITIONS[0]}
      active={active}
      reducedMotion={reducedMotion}
    />
  );
}
