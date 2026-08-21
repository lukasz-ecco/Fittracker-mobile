import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useApi } from './useApi';
import apiClient from '../api/client';
import { Exercise } from '../types/workout';

export function useSelectExercise(workoutId: string | string[], initialSelected: string | string[] | undefined) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    if (initialSelected && typeof initialSelected === 'string') {
      const ids = initialSelected.split(',').filter(Boolean).map(Number);
      setSelectedIds(ids);
    }
  }, [initialSelected]);

  const { data: exercises, isLoading, error, execute } = useApi<Exercise[]>('/exercises', 'GET');

  useEffect(() => {
    execute();
  }, [execute]);

  const toggleSelect = async (id: number) => {
    if (selectedIds.includes(id)) return; // Already added

    setSelectedIds(prev => [...prev, id]);

    try {
      await apiClient.post(`/workouts/${workoutId}/exercises`, { exerciseId: id });
    } catch (e) {
      console.error(e);
      setSelectedIds(prev => prev.filter(x => x !== id));
      Alert.alert('Błąd', 'Nie udało się dodać ćwiczenia.');
    }
  };

  const filteredExercises = exercises?.filter(e =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return {
    searchQuery,
    setSearchQuery,
    selectedIds,
    isLoading,
    error,
    execute,
    filteredExercises,
    toggleSelect
  };
}
