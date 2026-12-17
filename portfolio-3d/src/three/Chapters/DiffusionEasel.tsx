import { CHAPTER_MODEL_URLS, CHAPTER_POSITIONS } from '../constants';
import { VoxelModel } from './VoxelModel';
import type { ChapterModelProps } from './LLMServer';

export function DiffusionEasel({ active, reducedMotion }: ChapterModelProps) {
  return (
    <VoxelModel
      url={CHAPTER_MODEL_URLS.diffusion}
      position={CHAPTER_POSITIONS[2]}
      active={active}
      reducedMotion={reducedMotion}
    />
  );
}
