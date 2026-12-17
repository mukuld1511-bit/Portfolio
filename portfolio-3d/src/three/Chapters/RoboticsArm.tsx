import { CHAPTER_MODEL_URLS, CHAPTER_POSITIONS } from '../constants';
import { VoxelModel } from './VoxelModel';
import type { ChapterModelProps } from './LLMServer';

export function RoboticsArm({ active, reducedMotion }: ChapterModelProps) {
  return (
    <VoxelModel
      url={CHAPTER_MODEL_URLS.robotics}
      position={CHAPTER_POSITIONS[3]}
      active={active}
      reducedMotion={reducedMotion}
    />
  );
}
