export interface GoalType {
  id: number;
  name: string;
  label: string;
}

export interface TrainingGoal {
  id: number;
  fitnessLevel: number;
  isActive: boolean;
  notes: string | null;
  createdAt: string;
  goalType: GoalType;
}
