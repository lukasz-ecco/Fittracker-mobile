import { PlanRecommendationResponse } from './trainingPlan';

export interface TodayCompletedWorkoutItem {
  id: number;
  name: string;
  duration: number;
  volume: number;
  date: string | null;
  activityType: string;
}

export interface TodayCompletedSummary {
  count: number;
  totalDurationMinutes: number;
  totalVolumeKg: number;
  workouts: TodayCompletedWorkoutItem[];
}

export interface WeightLogEntry {
  id: number;
  weight: number;
  date: string;
  notes?: string | null;
}

export interface WeightSummaryData {
  currentWeight: number | null;
  height: number | null;
  bmi: number | null;
  bmiCategory: string | null;
  weightChange: number;
  history: WeightLogEntry[];
}

export interface DashboardSummaryResponse {
  todayPlan: PlanRecommendationResponse | null;
  todayCompleted: TodayCompletedSummary;
  weightSummary: WeightSummaryData;
}

export interface StepsTrackerState {
  currentSteps: number;
  dailyGoal: number;
  isPedometerAvailable: boolean;
  permissionGranted: boolean;
  isTrackingLive: boolean;
  caloriesBurned: number;
  distanceKm: number;
}
