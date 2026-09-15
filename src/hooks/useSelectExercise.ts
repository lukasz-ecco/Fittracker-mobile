import { useState, useEffect, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import apiClient from '../api/client';
import { Exercise } from '../types/workout';

const PAGE_SIZE = 20;

export function useSelectExercise(workoutId: string | string[], initialSelected: string | string[] | undefined) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelected && typeof initialSelected === 'string') {
      const ids = initialSelected.split(',').filter(Boolean).map(Number);
      setSelectedIds(ids);
    }
  }, [initialSelected]);

  // Debounce search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchExercises = useCallback(async (
    targetPage: number,
    query: string,
    mode: 'init' | 'more' = 'init'
  ) => {
    if (mode === 'init') {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setError(null);

    try {
      const response = await apiClient.get<Exercise[]>('/exercises', {
        params: {
          search: query.trim() || undefined,
          page: targetPage,
          limit: PAGE_SIZE,
        },
      });

      const data = response.data || [];
      const newItems: Exercise[] = Array.isArray(data)
        ? data
        : ((data as any)?.['hydra:member'] || (data as any)?.member || []);

      if (mode === 'more') {
        setExercises((prev) => {
          const existingIds = new Set(prev.map((e) => e.id));
          const filteredNew = newItems.filter((e) => !existingIds.has(e.id));
          return [...prev, ...filteredNew];
        });
      } else {
        setExercises(newItems);
      }

      setHasMore(newItems.length >= PAGE_SIZE);
      setPage(targetPage);
    } catch (err: any) {
      console.error('Błąd pobierania ćwiczeń:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || 'Nie udało się pobrać ćwiczeń.';
      setError(msg);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  const isFirstMount = useRef(true);
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fetchExercises(1, debouncedQuery, 'init');
      return;
    }

    setPage(1);
    fetchExercises(1, debouncedQuery, 'init');
  }, [debouncedQuery, fetchExercises]);

  const handleEndReached = () => {
    if (!isLoading && !isLoadingMore && hasMore) {
      fetchExercises(page + 1, debouncedQuery, 'more');
    }
  };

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

  return {
    searchQuery,
    setSearchQuery,
    selectedIds,
    exercises,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    fetchExercises: () => fetchExercises(1, debouncedQuery, 'init'),
    handleEndReached,
    toggleSelect,
  };
}
