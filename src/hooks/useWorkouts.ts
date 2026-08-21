import { useEffect } from 'react';
import { useApi } from './useApi';
import { Workout } from '../types/workout';

export function useWorkouts() {
  const { data: workouts, isLoading, error, execute } = useApi<Workout[]>('/workouts', 'GET');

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
