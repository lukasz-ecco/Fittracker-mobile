import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useApi } from './useApi';
import apiClient from '../api/client';
import { FullWorkout, WorkoutExercise, WorkoutExerciseSet } from '../types/workout';

export function useWorkoutDetails(id: string | string[]) {
  const { data: workout, isLoading, error, execute: fetchWorkout, setData } = useApi<FullWorkout>(`/workouts/${id}`, 'GET');

  useFocusEffect(
    useCallback(() => {
      fetchWorkout();
    }, [fetchWorkout])
  );

  const handleAddSet = async (workoutExerciseId: number, currentSets: number) => {
    const tempId = -Date.now(); // Tymczasowe ID
    const newSetData = {
      id: tempId,
      localId: tempId,
      setNumber: currentSets + 1,
      reps: 0,
      weight: 0,
      tempo: null,
      isCompleted: false,
      isDropSet: false
    };

    // 1. Optymistyczny update - pokazujemy od razu na ekranie
    setData((prevWorkout: FullWorkout | null) => {
      if (!prevWorkout) return prevWorkout;
      const updatedExercises = prevWorkout.workoutExercises.map((we: WorkoutExercise) => {
        if (we.id === workoutExerciseId) {
          return { ...we, workoutExerciseSets: [...we.workoutExerciseSets, newSetData] };
        }
        return we;
      });
      return { ...prevWorkout, workoutExercises: updatedExercises };
    });

    try {
      // 2. Wysyłamy do API w tle
      const res = await apiClient.post(`/workouts/exercises/${workoutExerciseId}/sets`, {
        reps: 0,
        weight: 0,
        setNumber: currentSets + 1
      });
      
      if (res.data) {
        // 3. Zamieniamy tymczasowe ID na prawdziwe z bazy
        setData((prevWorkout: FullWorkout | null) => {
          if (!prevWorkout) return prevWorkout;
          const updatedExercises = prevWorkout.workoutExercises.map((we: WorkoutExercise) => {
            if (we.id === workoutExerciseId) {
              return {
                ...we,
                workoutExerciseSets: we.workoutExerciseSets.map((set: WorkoutExerciseSet & { localId?: number }) => 
                  set.id === tempId ? { ...res.data, localId: tempId } : set
                )
              };
            }
            return we;
          });
          return { ...prevWorkout, workoutExercises: updatedExercises };
        });
      }
    } catch (e) {
      console.error(e);
      // W razie błędu wycofujemy zmianę
      setData((prevWorkout: FullWorkout | null) => {
        if (!prevWorkout) return prevWorkout;
        const updatedExercises = prevWorkout.workoutExercises.map((we: WorkoutExercise) => {
          if (we.id === workoutExerciseId) {
            return {
              ...we,
              workoutExerciseSets: we.workoutExerciseSets.filter((set: WorkoutExerciseSet) => set.id !== tempId)
            };
          }
          return we;
        });
        return { ...prevWorkout, workoutExercises: updatedExercises };
      });
      Alert.alert('Błąd', 'Nie udało się dodać serii.');
    }
  };

  return {
    workout,
    isLoading,
    error,
    fetchWorkout,
    handleAddSet,
    setData,
  };
}
