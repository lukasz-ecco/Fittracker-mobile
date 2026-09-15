import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { useWorkoutDetails } from '../../../hooks/useWorkoutDetails';
import apiClient from '../../../api/client';
import { WorkoutExercise, WorkoutExerciseSet } from '../../../types/workout';

import { ActiveExerciseMedia } from '../../../components/workouts/ActiveExerciseMedia';
import { ActiveSetGuideCard } from '../../../components/workouts/ActiveSetGuideCard';
import { SetsList } from '../../../components/workouts/SetsList';
import { RestTimerOverlay } from '../../../components/workouts/RestTimerOverlay';
import { EditSetModal } from '../../../components/workouts/EditSetModal';

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const DEFAULT_REST_DURATION_SECONDS = 90;

export default function ActiveWorkoutScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { workout, isLoading, error, fetchWorkout, setData } = useWorkoutDetails(id as string);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedSetId, setSelectedSetId] = useState<number | null>(null);
  const [editingSet, setEditingSet] = useState<WorkoutExerciseSet | null>(null);

  const [globalTime, setGlobalTime] = useState(0);
  const [restTime, setRestTime] = useState<number | null>(null);

  // Status IN_PROGRESS
  useEffect(() => {
    if (workout?.status === 'COMPLETED') {
      Alert.alert(
        'Trening zakończony',
        'Ten trening został już zakończony i jest dostępny tylko do podglądu.',
        [{ text: 'OK', onPress: () => router.replace(`/workouts/${workout.id}` as any) }]
      );
      return;
    }

    if (workout && (workout.status === 'DRAFT' || workout.status === 'PLANNED')) {
      apiClient.patch(`/workouts/${workout.id}`, { status: 'IN_PROGRESS' }).catch(console.error);
    }
  }, [workout]);

  // Global Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setGlobalTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Rest Timer
  useEffect(() => {
    if (restTime !== null && restTime > 0) {
      const interval = setInterval(() => {
        setRestTime((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearInterval(interval);
    } else if (restTime === 0) {
      setRestTime(null);
    }
  }, [restTime]);

  const exercises = workout?.workoutExercises || [];
  const currentExercise = exercises[currentIndex];
  const isLastExercise = currentIndex === exercises.length - 1;

  const currentSets = currentExercise?.workoutExerciseSets || [];

  // Reset wybranej serii przy zmianie ćwiczenia
  useEffect(() => {
    setSelectedSetId(null);
  }, [currentIndex, currentExercise?.id]);

  // Kolejna seria do wykonania (zawsze pierwsza nieukończona w kolejności)
  const nextUncompletedSet = useMemo(() => {
    if (!currentSets.length) return null;
    return currentSets.find((s) => !s.isCompleted) || null;
  }, [currentSets]);

  // Wyświetlana seria w karcie przewodnika (wybrana ręcznie lub kolejna do zrobienia)
  const displayedSet = useMemo(() => {
    if (!currentSets.length) return null;
    if (selectedSetId) {
      const found = currentSets.find((s) => s.id === selectedSetId);
      if (found) return found;
    }
    return nextUncompletedSet || currentSets[0];
  }, [currentSets, selectedSetId, nextUncompletedSet]);

  const isEligibleToFinish = displayedSet?.id === nextUncompletedSet?.id;
  const isResting = restTime !== null && restTime > 0;

  const completedSetsCount = currentSets.filter((s) => s.isCompleted).length;
  const allSetsCompleted = currentSets.length > 0 && completedSetsCount === currentSets.length;

  const nextSet = useMemo(() => {
    if (!displayedSet) return null;
    const nextIndex = currentSets.findIndex((s) => s.id === displayedSet.id) + 1;
    return currentSets[nextIndex] || null;
  }, [currentSets, displayedSet]);

  // Pomocnik DRY: aktualizacja serii w stanie lokalnym
  const updateSetInState = (setId: number, updates: Partial<WorkoutExerciseSet>) => {
    setData((prevWorkout) => {
      if (!prevWorkout) return prevWorkout;
      return {
        ...prevWorkout,
        workoutExercises: prevWorkout.workoutExercises.map((we) => {
          if (we.id === currentExercise?.id) {
            return {
              ...we,
              workoutExerciseSets: we.workoutExerciseSets.map((s) =>
                s.id === setId ? { ...s, ...updates } : s
              ),
            };
          }
          return we;
        }),
      };
    });
  };

  // Zakończenie aktywnej serii (z bezwzględną blokadą podczas przerwy i nie po kolei)
  const handleFinishSet = async (set: WorkoutExerciseSet) => {
    if (isResting) {
      Alert.alert(
        'Przerwa w toku',
        'Trwa przerwa i regeneracja. Odpocznij przed kolejną serią lub kliknij "Pomiń" w oknie timera.'
      );
      return;
    }

    if (nextUncompletedSet && set.id !== nextUncompletedSet.id) {
      Alert.alert(
        'Kolejność serii',
        `Musisz najpierw wykonać Serię ${nextUncompletedSet.setNumber}.`
      );
      return;
    }

    updateSetInState(set.id, { isCompleted: true });
    setSelectedSetId(null);
    setRestTime(DEFAULT_REST_DURATION_SECONDS);

    try {
      await apiClient.patch(`/workouts/sets/${set.id}`, { isCompleted: true });
    } catch (e) {
      console.error(e);
      Alert.alert('Błąd', 'Nie udało się zapisać ukończenia serii.');
    }
  };

  // Zmiana statusu checkboxem na liście (z bezwzględną blokadą podczas przerwy i nie po kolei)
  const handleToggleSetComplete = async (set: WorkoutExerciseSet) => {
    if (!set.isCompleted) {
      if (isResting) {
        Alert.alert(
          'Przerwa w toku',
          'Trwa przerwa i regeneracja. Odpocznij przed kolejną serią lub kliknij "Pomiń" w oknie timera.'
        );
        return;
      }

      // Tylko dokładnie kolejna nieukończona seria może być oznaczona
      if (nextUncompletedSet && set.id !== nextUncompletedSet.id) {
        Alert.alert(
          'Kolejność serii',
          `Musisz najpierw wykonać Serię ${nextUncompletedSet.setNumber}.`
        );
        return;
      }
    } else {
      // Tylko ostatnia ukończona seria może zostać cofnięta
      const hasSubsequentCompleted = currentSets.some(
        (other) => other.setNumber > set.setNumber && other.isCompleted
      );
      if (hasSubsequentCompleted) {
        Alert.alert(
          'Kolejność serii',
          'Aby odznaczyć tę serię, musisz najpierw odznaczyć późniejsze serie.'
        );
        return;
      }
    }

    const newValue = !set.isCompleted;
    updateSetInState(set.id, { isCompleted: newValue });

    if (newValue) {
      setSelectedSetId(null);
      setRestTime(DEFAULT_REST_DURATION_SECONDS);
    }

    try {
      await apiClient.patch(`/workouts/sets/${set.id}`, { isCompleted: newValue });
    } catch (e) {
      console.error(e);
    }
  };

  // Zapisanie wyedytowanych powtórzeń/ciężaru
  const handleSaveEditedSet = async (
    setId: number,
    reps: number,
    weight: number,
    markComplete?: boolean
  ) => {
    setEditingSet(null);
    updateSetInState(setId, {
      reps,
      weight,
      ...(markComplete !== undefined ? { isCompleted: markComplete } : {}),
    });

    if (markComplete) {
      setRestTime(DEFAULT_REST_DURATION_SECONDS);
    }

    try {
      const payload: any = { reps, weight };
      if (markComplete !== undefined) {
        payload.isCompleted = markComplete;
      }
      await apiClient.patch(`/workouts/sets/${setId}`, payload);
    } catch (e) {
      console.error(e);
      Alert.alert('Błąd', 'Nie udało się zaktualizować serii.');
    }
  };

  // Dodanie nowej serii do bieżącego ćwiczenia z natychmiastową (optymistyczną) aktualizacją UI
  const handleAddSetToExercise = async () => {
    if (!currentExercise) return;
    const lastSet = currentSets[currentSets.length - 1];
    const newSetNumber = currentSets.length + 1;
    const reps = lastSet ? lastSet.reps : 10;
    const weight = lastSet ? lastSet.weight : 0;
    const tempId = -Date.now();

    const optimisticSet: WorkoutExerciseSet = {
      id: tempId,
      setNumber: newSetNumber,
      reps,
      weight,
      tempo: null,
      isCompleted: false,
      isDropSet: false,
    };

    // 1. Natychmiastowa aktualizacja stanu lokalnego UI
    setData((prevWorkout) => {
      if (!prevWorkout) return prevWorkout;
      return {
        ...prevWorkout,
        workoutExercises: prevWorkout.workoutExercises.map((we) => {
          if (we.id === currentExercise.id) {
            return {
              ...we,
              workoutExerciseSets: [...we.workoutExerciseSets, optimisticSet],
            };
          }
          return we;
        }),
      };
    });
    setSelectedSetId(tempId);

    // 2. Wysłanie żądania do API w tle
    try {
      const response = await apiClient.post(`/workouts/exercises/${currentExercise.id}/sets`, {
        setNumber: newSetNumber,
        reps,
        weight,
      });

      const createdSet = response.data;
      // Podmieniamy tymczasowe ID na właściwe ID z bazy danych
      setData((prevWorkout) => {
        if (!prevWorkout) return prevWorkout;
        return {
          ...prevWorkout,
          workoutExercises: prevWorkout.workoutExercises.map((we) => {
            if (we.id === currentExercise.id) {
              return {
                ...we,
                workoutExerciseSets: we.workoutExerciseSets.map((s) =>
                  s.id === tempId ? createdSet : s
                ),
              };
            }
            return we;
          }),
        };
      });
      setSelectedSetId(createdSet.id);
    } catch (e) {
      console.error(e);
      // Wycofujemy dodaną serię w razie błędu sieci
      setData((prevWorkout) => {
        if (!prevWorkout) return prevWorkout;
        return {
          ...prevWorkout,
          workoutExercises: prevWorkout.workoutExercises.map((we) => {
            if (we.id === currentExercise.id) {
              return {
                ...we,
                workoutExerciseSets: we.workoutExerciseSets.filter((s) => s.id !== tempId),
              };
            }
            return we;
          }),
        };
      });
      Alert.alert('Błąd', 'Nie udało się dodać serii.');
    }
  };

  const handleFinishWorkout = () => {
    Alert.alert(
      'Zakończ trening',
      'Czy na pewno chcesz zakończyć ten trening?',
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Zakończ',
          onPress: async () => {
            try {
              const totalVolume = exercises.reduce((acc, ex) => {
                return acc + (ex.workoutExerciseSets || []).reduce((setAcc, set) => {
                  if (set.isCompleted) {
                    return setAcc + (set.reps || 0) * (set.weight || 0);
                  }
                  return setAcc;
                }, 0);
              }, 0);

              await apiClient.patch(`/workouts/${workout?.id}`, {
                status: 'COMPLETED',
                duration: Math.max(1, Math.floor(globalTime / 60)),
                volume: totalVolume,
              });

              router.replace('/workouts' as any);
            } catch (e) {
              console.error(e);
              Alert.alert('Błąd', 'Nie udało się zakończyć treningu.');
            }
          },
        },
      ]
    );
  };

  if (isLoading && !workout) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </SafeAreaView>
      </GradientBackground>
    );
  }

  if (error || !workout) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.centerContainer}>
          <Text style={styles.errorText}>{error || 'Nie znaleziono treningu'}</Text>
          <CustomButton title="Powrót" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} activeOpacity={0.7}>
            <Ionicons name="close" size={26} color="#F8FAFC" />
          </TouchableOpacity>
          <View style={styles.timerContainer}>
            <Ionicons name="time-outline" size={16} color="#60A5FA" style={{ marginRight: 6 }} />
            <Text style={styles.timerText}>{formatTime(globalTime)}</Text>
          </View>
          <TouchableOpacity
            onPress={handleFinishWorkout}
            style={styles.finishHeaderBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.finishHeaderText}>Zakończ</Text>
          </TouchableOpacity>
        </View>

        {exercises.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>Brak ćwiczeń w treningu.</Text>
            <CustomButton title="Zakończ" onPress={handleFinishWorkout} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Informacje i GIF ćwiczenia */}
            <ActiveExerciseMedia
              exercise={currentExercise.exercise}
              currentIndex={currentIndex}
              totalExercises={exercises.length}
            />

            {/* GŁÓWNA KARTA PROWADZĄCA ZA RĘKĘ */}
            <ActiveSetGuideCard
              activeSet={displayedSet}
              totalSets={currentSets.length}
              completedSetsCount={completedSetsCount}
              allSetsCompleted={allSetsCompleted}
              isResting={isResting}
              isEligibleToFinish={isEligibleToFinish}
              nextSetNumberToExecute={nextUncompletedSet?.setNumber}
              onFinishSet={handleFinishSet}
              onEditSet={(set) => setEditingSet(set)}
              onNextExercise={() => setCurrentIndex((prev) => Math.min(exercises.length - 1, prev + 1))}
              isLastExercise={isLastExercise}
              onFinishWorkout={handleFinishWorkout}
            />

            {/* LISTA WSZYSTKICH SERII Z PIGUŁKAMI I EDYCJĄ */}
            <SetsList
              sets={currentSets}
              activeSetId={displayedSet?.id}
              isResting={isResting}
              onToggleSetComplete={handleToggleSetComplete}
              onSelectActiveSet={(set) => setSelectedSetId(set.id)}
              onEditSet={(set) => setEditingSet(set)}
              onAddSet={handleAddSetToExercise}
            />

            {/* Nawigacja między ćwiczeniami */}
            <View style={styles.navigationButtons}>
              <CustomButton
                title="Poprzednie ćwiczenie"
                variant="secondary"
                onPress={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                style={{ flex: 1, marginRight: 8 }}
                icon={<Ionicons name="arrow-back" size={18} color={currentIndex === 0 ? '#6B7280' : '#4F46E5'} />}
              />
              {!isLastExercise ? (
                <CustomButton
                  title="Następne ćwiczenie"
                  onPress={() => setCurrentIndex((prev) => Math.min(exercises.length - 1, prev + 1))}
                  style={{ flex: 1, marginLeft: 8 }}
                  icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
                />
              ) : (
                <CustomButton
                  title="Zakończ trening"
                  onPress={handleFinishWorkout}
                  style={{ flex: 1, marginLeft: 8, backgroundColor: '#10B981' }}
                  icon={<Ionicons name="trophy" size={18} color="#FFF" />}
                />
              )}
            </View>
          </ScrollView>
        )}

        {/* Modal edycji powtórzeń i ciężaru */}
        <EditSetModal
          visible={editingSet !== null}
          set={editingSet}
          exerciseName={currentExercise?.exercise?.name}
          canMarkComplete={
            editingSet
              ? !currentSets.find((s) => s.setNumber < editingSet.setNumber && !s.isCompleted)
              : true
          }
          onClose={() => setEditingSet(null)}
          onSave={handleSaveEditedSet}
        />

        {/* Nakładka z timerem przerwy */}
        {restTime !== null && (
          <RestTimerOverlay
            restTime={restTime}
            nextSet={nextSet}
            onClose={() => setRestTime(null)}
            onAdd30s={() => setRestTime(restTime + 30)}
            onSub30s={() => setRestTime(Math.max(0, restTime - 30))}
          />
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeBtn: {
    padding: 6,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  timerText: {
    color: '#60A5FA',
    fontWeight: 'bold',
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
  finishHeaderBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  finishHeaderText: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: { padding: 16, paddingBottom: 280 },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 18,
    textAlign: 'center',
  },
});
