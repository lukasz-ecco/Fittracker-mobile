import { useState, useCallback, useEffect } from 'react';
import apiClient from '../api/client';
import { AxiosError } from 'axios';
import { WorkoutTemplate, CreateWorkoutTemplateInput } from '../types/workoutTemplate';

export function useWorkoutTemplates(autoFetch: boolean = true) {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const extractError = (err: any): string => {
    if (err instanceof AxiosError && err.response?.data) {
      return err.response.data.error || err.response.data.message || `Błąd serwera (${err.response.status})`;
    }
    return err?.message || 'Wystąpił nieoczekiwany błąd.';
  };

  const fetchTemplates = useCallback(async (): Promise<WorkoutTemplate[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<WorkoutTemplate[]>('/workout-templates');
      setTemplates(response.data);
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTemplate = useCallback(
    async (input: CreateWorkoutTemplateInput): Promise<WorkoutTemplate | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.post<WorkoutTemplate>('/workout-templates', input);
        setTemplates((prev) => [response.data, ...prev]);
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

  const createFromWorkout = useCallback(
    async (workoutId: number, customName?: string): Promise<WorkoutTemplate | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const payload = customName ? { name: customName } : {};
        const response = await apiClient.post<WorkoutTemplate>(
          `/workout-templates/from-workout/${workoutId}`,
          payload
        );
        setTemplates((prev) => [response.data, ...prev]);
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

  const fetchTemplateDetails = useCallback(async (id: number): Promise<WorkoutTemplate | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<WorkoutTemplate>(`/workout-templates/${id}`);
      return response.data;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateTemplate = useCallback(
    async (id: number, input: Partial<CreateWorkoutTemplateInput>): Promise<WorkoutTemplate | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await apiClient.patch<WorkoutTemplate>(`/workout-templates/${id}`, input);
        setTemplates((prev) => prev.map((t) => (t.id === id ? response.data : t)));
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

  const deleteTemplate = useCallback(async (id: number): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.delete(`/workout-templates/${id}`);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      return true;
    } catch (err: any) {
      const msg = extractError(err);
      setError(msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoFetch) {
      fetchTemplates();
    }
  }, [autoFetch, fetchTemplates]);

  return {
    templates,
    isLoading,
    error,
    fetchTemplates,
    fetchTemplateDetails,
    createTemplate,
    createFromWorkout,
    updateTemplate,
    deleteTemplate,
  };
}
