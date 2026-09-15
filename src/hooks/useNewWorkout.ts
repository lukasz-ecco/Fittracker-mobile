import { useState } from 'react';
import { Alert } from 'react-native';
import apiClient from '../api/client';
import {
  Exercise,
  Workout,
  DraftWorkoutExercise,
  DraftWorkoutSet,
  ExerciseLastHistoryResponse,
} from '../types/workout';
import { WorkoutTemplate } from '../types/workoutTemplate';

export function useNewWorkout() {
  const defaultName = `Trening - ${new Date().toLocaleDateString('pl-PL')}`;
  const [name, setName] = useState(defaultName);
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<DraftWorkoutExercise[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddExercise = async (exercise: Exercise) => {
    // Check if already in draft list
    const isAlreadyAdded = exercises.some((e) => e.exercise.id === exercise.id);
    if (isAlreadyAdded) {
      Alert.alert('Uwaga', 'To ćwiczenie zostało już dodane do tego treningu.');
      return;
    }

    setIsLoadingHistory(true);
    try {
      const response = await apiClient.get<ExerciseLastHistoryResponse>(
        `/exercises/${exercise.id}/last-history`
      );

      let draftSets: DraftWorkoutSet[] = [];

      if (response.data && Array.isArray(response.data.sets) && response.data.sets.length > 0) {
        draftSets = response.data.sets.map((s, idx) => ({
          setNumber: idx + 1,
          reps: s.reps ?? 8,
          weight: s.weight !== null && s.weight !== undefined ? s.weight : null,
        }));
      } else {
        // First time fallback: 3 sets of 8 reps, weight null (placeholder 0)
        draftSets = [
          { setNumber: 1, reps: 8, weight: null },
          { setNumber: 2, reps: 8, weight: null },
          { setNumber: 3, reps: 8, weight: null },
        ];
      }

      setExercises((prev) => [
        ...prev,
        {
          exercise,
          notes: '',
          sets: draftSets,
        },
      ]);
    } catch (err) {
      console.error('Błąd pobierania historii ćwiczenia:', err);
      // Fallback on network/API failure
      setExercises((prev) => [
        ...prev,
        {
          exercise,
          notes: '',
          sets: [
            { setNumber: 1, reps: 8, weight: null },
            { setNumber: 2, reps: 8, weight: null },
            { setNumber: 3, reps: 8, weight: null },
          ],
        },
      ]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleUpdateNotes = (exerciseIndex: number, notes: string) => {
    setExercises((prev) => {
      const updated = [...prev];
      updated[exerciseIndex] = { ...updated[exerciseIndex], notes };
      return updated;
    });
  };

  const handleAddSet = (exerciseIndex: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      const ex = updated[exerciseIndex];
      const prevSet = ex.sets[ex.sets.length - 1];

      const newSet: DraftWorkoutSet = {
        setNumber: ex.sets.length + 1,
        reps: prevSet ? prevSet.reps : 8,
        weight: prevSet ? prevSet.weight : null,
      };

      updated[exerciseIndex] = {
        ...ex,
        sets: [...ex.sets, newSet],
      };
      return updated;
    });
  };

  const handleRemoveSet = (exerciseIndex: number, setIndex: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      const ex = updated[exerciseIndex];
      if (ex.sets.length <= 1) return prev;

      const filtered = ex.sets.filter((_, idx) => idx !== setIndex);
      const renumbered = filtered.map((s, idx) => ({ ...s, setNumber: idx + 1 }));

      updated[exerciseIndex] = { ...ex, sets: renumbered };
      return updated;
    });
  };

  const handleUpdateSet = (
    exerciseIndex: number,
    setIndex: number,
    field: 'weight' | 'reps',
    value: number | null
  ) => {
    setExercises((prev) => {
      const updated = [...prev];
      const ex = updated[exerciseIndex];
      const updatedSets = [...ex.sets];

      updatedSets[setIndex] = {
        ...updatedSets[setIndex],
        [field]: value,
      };

      updated[exerciseIndex] = { ...ex, sets: updatedSets };
      return updated;
    });
  };

  const handleRemoveExercise = (exerciseIndex: number) => {
    setExercises((prev) => prev.filter((_, idx) => idx !== exerciseIndex));
  };

  const handleImportTemplate = (template: WorkoutTemplate) => {
    if (!template.exercises || template.exercises.length === 0) {
      Alert.alert('Pusty szablon', 'Wybrany szablon nie zawiera żadnych ćwiczeń.');
      return;
    }

    const mapTemplateExercises = (): DraftWorkoutExercise[] => {
      return (template.exercises || []).map((item) => ({
        exercise: item.exercise,
        notes: item.notes || '',
        sets: (item.sets && item.sets.length > 0)
          ? item.sets.map((s, idx) => ({
              setNumber: idx + 1,
              reps: s.reps ?? 8,
              weight: s.weight !== null && s.weight !== undefined && s.weight > 0 ? s.weight : null,
            }))
          : [
              { setNumber: 1, reps: 8, weight: null },
              { setNumber: 2, reps: 8, weight: null },
              { setNumber: 3, reps: 8, weight: null },
            ],
      }));
    };

    const applyImport = (replace: boolean) => {
      const imported = mapTemplateExercises();
      if (replace) {
        setExercises(imported);
        if (!name.trim() || name.startsWith('Trening - ')) {
          setName(template.name);
        }
        if (template.description && !description.trim()) {
          setDescription(template.description);
        }
      } else {
        const existingIds = new Set(exercises.map((e) => e.exercise.id));
        const newOnes = imported.filter((e) => !existingIds.has(e.exercise.id));
        if (newOnes.length === 0) {
          Alert.alert('Informacja', 'Wszystkie ćwiczenia z tego szablonu znajdują się już na liście.');
          return;
        }
        setExercises((prev) => [...prev, ...newOnes]);
      }
    };

    if (exercises.length > 0) {
      Alert.alert(
        'Import z szablonu',
        `Jak chcesz dodać ćwiczenia z szablonu "${template.name}"?`,
        [
          { text: 'Anuluj', style: 'cancel' },
          {
            text: 'Zastąp obecne',
            style: 'destructive',
            onPress: () => applyImport(true),
          },
          {
            text: 'Dodaj do listy',
            onPress: () => applyImport(false),
          },
        ]
      );
    } else {
      applyImport(true);
    }
  };

  const handleCreateWorkout = async (): Promise<Workout | null> => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę treningu.');
      return null;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload: any = {
        name: name.trim(),
        date: new Date().toISOString(),
      };

      if (description.trim()) {
        payload.description = description.trim();
      }

      if (exercises.length > 0) {
        payload.exercises = exercises.map((item, idx) => ({
          exerciseId: item.exercise.id,
          orderIndex: idx + 1,
          notes: item.notes?.trim() || undefined,
          sets: item.sets.map((s, sIdx) => ({
            setNumber: sIdx + 1,
            reps: s.reps || 8,
            weight: s.weight !== null && s.weight !== undefined ? s.weight : 0,
          })),
        }));
      }

      const response = await apiClient.post<Workout>('/workouts', payload);
      return response.data;
    } catch (err: any) {
      console.error('Błąd tworzenia treningu:', err);
      const msg = err.response?.data?.error || 'Nie udało się utworzyć treningu.';
      setError(msg);
      Alert.alert('Błąd', msg);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    name,
    setName,
    description,
    setDescription,
    exercises,
    isLoadingHistory,
    isSubmitting,
    error,
    handleAddExercise,
    handleUpdateNotes,
    handleAddSet,
    handleRemoveSet,
    handleUpdateSet,
    handleRemoveExercise,
    handleImportTemplate,
    handleCreateWorkout,
  };
}
