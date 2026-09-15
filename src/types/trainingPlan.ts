import { FullWorkout } from './workout';

export interface PlanUserSummary {
  id: number;
  name?: string | null;
  surrname?: string | null;
  email: string;
}

export interface TrainingPlan {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  user: PlanUserSummary;
  creator?: PlanUserSummary | null;
  workouts: FullWorkout[];
}

export interface PlanDayInput {
  name?: string;
  dayNumber?: number;
  isRestDay?: boolean;
  notes?: string;
  templateId?: number;
  existingWorkoutId?: number;
}

export interface CreateTrainingPlanInput {
  name: string;
  description?: string;
  traineeId?: number;
  isActive?: boolean;
  workouts?: PlanDayInput[];
}
