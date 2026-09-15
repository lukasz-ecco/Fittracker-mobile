import { Exercise } from './workout';

export interface WorkoutTemplateExerciseSet {
  id?: number;
  setNumber: number;
  reps?: number | null;
  weight?: number | null;
  tempo?: string | null;
}

export interface WorkoutTemplateExercise {
  id: number;
  exercise: Exercise;
  orderIndex: number;
  notes?: string | null;
  sets: WorkoutTemplateExerciseSet[];
}

export interface WorkoutTemplate {
  id: number;
  name: string;
  description?: string | null;
  createdAt: string;
  exercisesCount?: number;
  exercises?: WorkoutTemplateExercise[];
}

export interface CreateWorkoutTemplateInput {
  name: string;
  description?: string;
  exercises?: {
    exerciseId: number;
    orderIndex?: number;
    notes?: string;
    sets?: {
      setNumber?: number;
      reps?: number;
      weight?: number;
      tempo?: string;
    }[];
  }[];
}

export interface TemplateExerciseDraftSet {
  setNumber: number;
  reps: number;
  weight: number;
  tempo?: string;
}

export interface TemplateExerciseDraft {
  localId: string;
  exercise: Exercise;
  notes?: string;
  sets: TemplateExerciseDraftSet[];
}

