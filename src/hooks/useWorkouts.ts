import { useEffect } from 'react';
import { useApi } from './useApi';
import { Workout } from '../types/workout';

export function useWorkouts(status?: string) {
  const endpoint = status ? `/workouts?status=${status}` : '/workouts';
  const { data: workouts, isLoading, error, execute } = useApi<Workout[]>(endpoint, 'GET');

  useEffect(() => {
    execute();
  }, [execute]);

  return {
    workouts,
    isLoading,
    error,
    execute,
  };
}
