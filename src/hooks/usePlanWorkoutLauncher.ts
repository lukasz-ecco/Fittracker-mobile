import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import apiClient from '../api/client';
import { PlanRecommendationResponse } from '../types/trainingPlan';
import { FullWorkout } from '../types/workout';

export function usePlanWorkoutLauncher() {
  const router = useRouter();
  const [recommendation, setRecommendation] = useState<PlanRecommendationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendation = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<PlanRecommendationResponse>(
        '/training-plans/active/recommended-workout'
      );
      setRecommendation(response.data);
    } catch (err: any) {
      console.error('Błąd pobierania rekomendacji z planu:', err);
      setError(err?.response?.data?.error || 'Nie udało się pobrać rekomendacji treningowej.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendation();
  }, [fetchRecommendation]);

  const startWorkoutFromPlan = async (planWorkoutId: number): Promise<FullWorkout | null> => {
    setIsStarting(true);
    try {
      const response = await apiClient.post<FullWorkout>(
        `/training-plans/workouts/${planWorkoutId}/start`
      );
      const session = response.data;
      if (session && session.id) {
        router.replace({
          pathname: '/workouts/active',
          params: { id: session.id },
        } as any);
        return session;
      }
      return null;
    } catch (err: any) {
      console.error('Błąd uruchamiania treningu z planu:', err);
      const msg = err?.response?.data?.error || 'Nie udało się rozpocząć treningu z planu.';
      Alert.alert('Błąd startu treningu', msg);
      return null;
    } finally {
      setIsStarting(false);
    }
  };

  return {
    recommendation,
    isLoading,
    isStarting,
    error,
    fetchRecommendation,
    startWorkoutFromPlan,
  };
}
