import { useState, useCallback } from 'react';
import apiClient from '../api/client';
import { AxiosError } from 'axios';
import { TrainingPlan, CreateTrainingPlanInput, PlanDayInput } from '../types/trainingPlan';
import { FullWorkout } from '../types/workout';

export function useTrainingPlans() {
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [activePlan, setActivePlan] = useState<TrainingPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const extractError = (err: any): string => {
    if (err instanceof AxiosError && err.response?.data) {
      return err.response.data.error || err.response.data.message || `Błąd serwera (${err.response.status})`;
    }
    return err?.message || 'Wystąpił nieoczekiwany błąd.';
  };

  const fetchPlans = useCallback(async (traineeId?: number): Promise<TrainingPlan[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const url = traineeId ? `/training-plans?traineeId=${traineeId}` : '/training-plans';
      const response = await apiClient.get<TrainingPlan[]>(url);
      setPlans(response.data);
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchActivePlan = useCallback(async (): Promise<TrainingPlan | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<TrainingPlan | null>('/training-plans/active');
      setActivePlan(response.data);
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPlanDetails = useCallback(async (id: number): Promise<TrainingPlan | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<TrainingPlan>(`/training-plans/${id}`);
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createPlan = useCallback(async (input: CreateTrainingPlanInput): Promise<TrainingPlan | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post<TrainingPlan>('/training-plans', input);
      setPlans((prev) => [response.data, ...prev]);
      if (response.data.isActive) {
        setActivePlan(response.data);
      }
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const activatePlan = useCallback(async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post<TrainingPlan>(`/training-plans/${id}/activate`);
      setActivePlan(response.data);
      setPlans((prev) =>
        prev.map((p) => ({
          ...p,
          isActive: p.id === id,
        }))
      );
      return true;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deletePlan = useCallback(async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.delete(`/training-plans/${id}`);
      setPlans((prev) => prev.filter((p) => p.id !== id));
      if (activePlan?.id === id) {
        setActivePlan(null);
      }
      return true;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [activePlan?.id]);

  const addWorkoutToPlan = useCallback(
    async (planId: number, data: PlanDayInput): Promise<FullWorkout | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.post<FullWorkout>(`/training-plans/${planId}/workouts`, data);
        return response.data;
      } catch (err: any) {
        const msg = extractError(err);
        setError(msg);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    plans,
    activePlan,
    isLoading,
    error,
    fetchPlans,
    fetchActivePlan,
    fetchPlanDetails,
    createPlan,
    activatePlan,
    deletePlan,
    addWorkoutToPlan,
  };
}
