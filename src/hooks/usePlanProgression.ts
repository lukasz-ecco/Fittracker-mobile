import { useState, useCallback } from 'react';
import apiClient from '../api/client';
import { AxiosError } from 'axios';
import { PlanExerciseProgression, ProgressionEvaluation, SaveProgressionDto } from '../types/progression';

export function usePlanProgression() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const extractError = (err: any): string => {
    if (err instanceof AxiosError && err.response?.data) {
      return err.response.data.error || err.response.data.message || `Błąd serwera (${err.response.status})`;
    }
    return err?.message || 'Wystąpił nieoczekiwany błąd.';
  };

  const getExerciseProgression = useCallback(
    async (
      exerciseId: number
    ): Promise<{ progression: PlanExerciseProgression | null; evaluation: ProgressionEvaluation } | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.get<{
          progression: PlanExerciseProgression | null;
          evaluation: ProgressionEvaluation;
        }>(`/training-plans/days/exercises/${exerciseId}/progression`);
        return response.data;
      } catch (err: any) {
        setError(extractError(err));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const saveProgression = useCallback(
    async (
      exerciseId: number,
      dto: SaveProgressionDto
    ): Promise<{ progression: PlanExerciseProgression; evaluation: ProgressionEvaluation } | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.post<{
          progression: PlanExerciseProgression;
          evaluation: ProgressionEvaluation;
        }>(`/training-plans/days/exercises/${exerciseId}/progression`, dto);
        return response.data;
      } catch (err: any) {
        setError(extractError(err));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const deleteProgression = useCallback(async (exerciseId: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.delete(`/training-plans/days/exercises/${exerciseId}/progression`);
      return true;
    } catch (err: any) {
      setError(extractError(err));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    getExerciseProgression,
    saveProgression,
    deleteProgression,
  };
}
