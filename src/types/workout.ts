export interface ExerciseMuscleInfo {
  id: number;
  name: string;
  bodyPart?: string | null;
  activationLevel?: 'low' | 'medium' | 'high' | string | null;
  activationLabel?: string | null;
}

export interface SupportedGoalInfo {
  id: number;
  name: string;
  label: string;
}

export interface Exercise {
  id: number;
  name: string;
  difficulty: number;
  type: string;
  gifUrl?: string | null;
  description?: string | null;
}

export interface ExerciseDetail extends Exercise {
  muscles?: ExerciseMuscleInfo[];
  supportedGoals?: SupportedGoalInfo[];
}

export interface Workout {
  id: number;
  name: string;
  date: string;
  status: 'DRAFT' | 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | string;
  duration: number | null;
  volume: number | null;
  notes: string | null;
  dayNumber?: number | null;
  isRestDay?: boolean;
  activityType?: string | null;
  plannedDurationMinutes?: number | null;
  plannedDistanceKm?: number | null;
  trainingPlanId?: number | null;
  trainingPlanName?: string | null;
  template?: {
    id: number;
    name: string;
    description?: string | null;
  } | null;
  workoutExercises?: WorkoutExercise[];
}

export interface WorkoutExerciseSet {
  id: number;
  setNumber: number;
  reps: number;
  weight: number;
  tempo: string | null;
  isCompleted: boolean;
  isDropSet: boolean;
}

export interface WorkoutExercise {
  id: number;
  exercise: Exercise;
  orderIndex: number;
  notes: string | null;
  workoutExerciseSets: WorkoutExerciseSet[];
}

export interface FullWorkout {
  id: number;
  name: string;
  description: string | null;
  date: string | null;
  status: string;
  duration: number | null;
  volume: number | null;
  dayNumber?: number | null;
  isRestDay?: boolean;
  activityType?: string | null;
  plannedDurationMinutes?: number | null;
  plannedDistanceKm?: number | null;
  trainingPlanId?: number | null;
  trainingPlanName?: string | null;
  template?: {
    id: number;
    name: string;
    description?: string | null;
  } | null;
  workoutExercises: WorkoutExercise[];
}

export interface ExerciseLastHistoryResponse {
  hasHistory: boolean;
  workoutDate?: string | null;
  sets: {
    setNumber: number;
    reps: number;
    weight: number | null;
    tempo?: string | null;
    isDropSet?: boolean;
  }[];
}

export interface DraftWorkoutSet {
  setNumber: number;
  reps: number;
  weight: number | null;
}

export interface DraftWorkoutExercise {
  exercise: Exercise;
  notes?: string;
  sets: DraftWorkoutSet[];
}

