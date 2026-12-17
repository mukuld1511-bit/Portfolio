import { CHAPTER_MODEL_URLS, CHAPTER_POSITIONS } from '../constants';
import { VoxelModel } from './VoxelModel';
import type { ChapterModelProps } from './LLMServer';

export function ProjectsShelf({ active, reducedMotion }: ChapterModelProps) {
  return (
    <VoxelModel
      url={CHAPTER_MODEL_URLS.projects}
      position={CHAPTER_POSITIONS[4]}
      active={active}
      reducedMotion={reducedMotion}
    />
  );
}
