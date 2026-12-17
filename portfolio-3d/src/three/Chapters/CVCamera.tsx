import { CHAPTER_MODEL_URLS, CHAPTER_POSITIONS } from '../constants';
import { VoxelModel } from './VoxelModel';
import type { ChapterModelProps } from './LLMServer';

export function CVCamera({ active, reducedMotion }: ChapterModelProps) {
  return (
    <VoxelModel
      url={CHAPTER_MODEL_URLS.cv}
      position={CHAPTER_POSITIONS[1]}
      active={active}
      reducedMotion={reducedMotion}
    />
  );
}
