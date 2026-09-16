import { FullWorkout } from './workout';

export interface PlanUserSummary {
  id: number;
  name?: string | null;
  surrname?: string | null;
  email: string;
}

export type ActivityType =
  | 'WORKOUT'
  | 'WALK'
  | 'CYCLING'
  | 'RUNNING'
  | 'SWIMMING'
  | 'YOGA'
  | 'STRETCHING'
  | 'FULL_REST'
  | 'OTHER';

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  WORKOUT: 'Trening siłowy',
  WALK: 'Spacer / Marsz',
  CYCLING: 'Rower',
  RUNNING: 'Bieganie',
  SWIMMING: 'Pływanie',
  YOGA: 'Joga / Mobility',
  STRETCHING: 'Rozciąganie',
  FULL_REST: 'Pełny odpoczynek',
  OTHER: 'Inna aktywność',
};

export const ACTIVITY_ICONS: Record<ActivityType, string> = {
  WORKOUT: 'barbell',
  WALK: 'walk',
  CYCLING: 'bicycle',
  RUNNING: 'fitness',
  SWIMMING: 'water',
  YOGA: 'body',
  STRETCHING: 'expand',
  FULL_REST: 'bed',
  OTHER: 'heart-half',
};

export interface TrainingPlan {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  cycleDays: number;
  createdAt: string;
  user: PlanUserSummary;
  creator?: PlanUserSummary | null;
  workouts: FullWorkout[];
}

export interface PlanDayInput {
  id?: number;
  name?: string;
  dayNumber?: number;
  isRestDay?: boolean;
  activityType?: ActivityType;
  plannedDurationMinutes?: number;
  plannedDistanceKm?: number;
  notes?: string;
  templateId?: number;
  existingWorkoutId?: number;
  template?: {
    id: number;
    name: string;
    description?: string | null;
  } | null;
  workoutExercises?: any[];
}

export interface CreateTrainingPlanInput {
  name: string;
  description?: string;
  cycleDays: number;
  traineeId?: number;
  isActive?: boolean;
  workouts?: PlanDayInput[];
}

export interface CycleIntervalActivity {
  dayNumber: number;
  name: string;
  activityType: ActivityType | string;
  duration?: number | null;
  distance?: number | null;
}

export interface CycleInterval {
  fromDay: number;
  toDay: number;
  restDaysCount: number;
  activities: CycleIntervalActivity[];
}

export interface CycleAnalysisResponse {
  cycleDays: number;
  workoutDaysCount: number;
  restDaysCount: number;
  activeRecoveryDaysCount: number;
  workoutDays: number[];
  intervals: CycleInterval[];
  recommendation: string | null;
}

export type RecommendationStatus = 'OVERDUE' | 'TODAY' | 'NEXT_IN_CYCLE' | 'EMPTY_PLAN';

export interface PlanRecommendationResponse {
  hasActivePlan: boolean;
  plan?: TrainingPlan;
  status?: RecommendationStatus;
  reason?: string;
  recommendedWorkout?: FullWorkout | null;
  allPlanWorkouts?: FullWorkout[];
}
