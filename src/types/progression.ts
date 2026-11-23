export type ProgressionType = 'weight' | 'reps';

export interface PlanExerciseProgression {
  id: number;
  progressionType: ProgressionType;
  stepValue: number;
  intervalWeeks: number;
  autoApply: boolean;
  isActive: boolean;
  createdAt: string;
  lastAppliedAt?: string | null;
}

export interface ProgressionEvaluation {
  hasProgression: boolean;
  isDue: boolean;
  type?: ProgressionType | null;
  stepValue?: number | null;
  intervalWeeks?: number | null;
  autoApply: boolean;
  reason?: string | null;
  suggestedWeightAddition: number;
  suggestedRepsAddition: number;
}

export interface SaveProgressionDto {
  progressionType: ProgressionType;
  stepValue: number;
  intervalWeeks: number;
  autoApply: boolean;
  isActive?: boolean;
}
