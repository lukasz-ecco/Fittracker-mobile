import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/client';
import { ExerciseDetail } from '../types/workout';

export function useExerciseDetails(id?: string | string[]) {
  const [exercise, setExercise] = useState<ExerciseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const exerciseId = Array.isArray(id) ? id[0] : id;

  const fetchExerciseDetails = useCallback(async () => {
    if (!exerciseId) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiClient.get<ExerciseDetail>(`/exercises/${exerciseId}`);
      setExercise(response.data);
    } catch (err: any) {
      console.error('Błąd pobierania szczegółów ćwiczenia:', err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Nie udało się pobrać szczegółów ćwiczenia.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [exerciseId]);

  useEffect(() => {
    fetchExerciseDetails();
  }, [fetchExerciseDetails]);

  return {
    exercise,
    isLoading,
    error,
    refetch: fetchExerciseDetails,
  };
}
