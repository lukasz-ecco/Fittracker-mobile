export interface Exercise {
  id: number;
  name: string;
  difficulty: number;
  type: string;
}

export interface Workout {
  id: number;
  name: string;
  date: string;
  duration: number | null;
  volume: number | null;
  notes: string | null;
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
  workoutExercises: WorkoutExercise[];
}
