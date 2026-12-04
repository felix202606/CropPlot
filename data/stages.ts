import { crops, getCrop } from "@/lib/knowledge/crops";
import type { Stage } from "@/lib/knowledge/crops";

export type StagePage = {
  plant: string;
  stage: string;
  cropName: string;
  current: Stage;
  previous: Stage | null;
  next: Stage | null;
};

export const stagePages: StagePage[] = crops.flatMap((crop) =>
  crop.stages.map((stage, index) => ({
    plant: crop.slug,
    stage: stage.id,
    cropName: crop.name,
    current: stage,
    previous: crop.stages[index - 1] ?? null,
    next: crop.stages[index + 1] ?? null,
  })),
);

export function getStagePage(plant: string, stage: string) {
  return stagePages.find((page) => page.plant === plant && page.stage === stage);
}

export function stagesFor(plant: string) {
  return getCrop(plant)?.stages ?? [];
}
