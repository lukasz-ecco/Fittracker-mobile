import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Keyboard, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { WorkoutExercise } from '../../../types/workout';
import WorkoutExerciseCard from '../../../components/workouts/WorkoutExerciseCard';
import { useWorkoutDetails } from '../../../hooks/useWorkoutDetails';
import { useWorkoutTemplates } from '../../../hooks/useWorkoutTemplates';

import apiClient from '../../../api/client';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { workout, isLoading, error, fetchWorkout, handleAddSet } = useWorkoutDetails(id as string);
  const { createFromWorkout } = useWorkoutTemplates(false);

  const handleSaveAsTemplate = () => {
    if (!workout?.id) return;
    Alert.alert(
      'Zapisz jako szablon',
      `Czy chcesz zapisać trening "${workout.name}" jako szablon treningowy do wielokrotnego użytku w planach?`,
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Zapisz',
          onPress: async () => {
            const template = await createFromWorkout(workout.id);
            if (template) {
              Alert.alert('Sukces', `Szablon "${template.name}" został utworzony i jest dostępny w planach treningowych!`);
            }
          },
        },
      ]
    );
  };

  const handleStartWorkout = async () => {
    if (!workout?.workoutExercises || workout.workoutExercises.length === 0) {
      Alert.alert('Brak ćwiczeń', 'Dodaj przynajmniej jedno ćwiczenie przed rozpoczęciem treningu.');
      return;
    }

    Keyboard.dismiss(); // Wymusza blur na aktywnym polu tekstowym, co uruchamia zapis
    await new Promise(resolve => setTimeout(resolve, 200));

    router.push({
      pathname: '/workouts/active',
      params: { id: workout.id }
    });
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
              const totalVolume = (workout?.workoutExercises || []).reduce((acc, ex) => {
                return acc + (ex.workoutExerciseSets || []).reduce((setAcc, set) => {
                  if (set.isCompleted) {
                    return setAcc + (set.reps || 0) * (set.weight || 0);
                  }
                  return setAcc;
                }, 0);
              }, 0);

              await apiClient.patch(`/workouts/${workout?.id}`, {
                status: 'COMPLETED',
                volume: totalVolume,
              });
              fetchWorkout();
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
        <View style={styles.header}>
          <Ionicons 
            name="arrow-back" 
            size={28} 
            color="#F8FAFC" 
            onPress={() => router.back()} 
            style={styles.backIcon}
          />
          <Text style={styles.title} numberOfLines={1}>{workout.name}</Text>
          <TouchableOpacity onPress={handleSaveAsTemplate} style={{ padding: 4 }}>
            <Ionicons name="bookmark-outline" size={24} color="#60A5FA" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {workout.status === 'COMPLETED' && (
            <View style={styles.completedBanner}>
              <Ionicons name="checkmark-circle" size={28} color="#10B981" />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.completedBannerTitle}>Trening Zakończony (Tylko do podglądu)</Text>
                <Text style={styles.completedBannerSubtext}>
                  {workout.duration ? `${workout.duration} min • ` : ''}
                  {workout.volume !== null ? `${workout.volume} kg objętości` : 'Trening został zaliczony'}
                </Text>
              </View>
            </View>
          )}

          {workout.description ? (
            <Text style={styles.description}>{workout.description}</Text>
          ) : null}

          {workout.workoutExercises.map((we: WorkoutExercise, index: number) => (
            <WorkoutExerciseCard 
              key={we.id}
              exercise={we}
              index={index}
              isReadOnly={workout.status === 'COMPLETED'}
              onAddSet={handleAddSet}
              onUpdate={() => fetchWorkout()}
            />
          ))}

          {workout.status !== 'COMPLETED' && (
            <>
              <CustomButton 
                title={workout.status === 'IN_PROGRESS' ? "Wróć do Treningu" : "Rozpocznij trening"}
                icon={<Ionicons name={workout.status === 'IN_PROGRESS' ? "refresh" : "play"} size={18} color="#FFFFFF" />}
                onPress={handleStartWorkout}
                style={{ marginTop: 16, marginBottom: 8 }}
              />
              {workout.status === 'IN_PROGRESS' && (
                <CustomButton 
                  title="Zakończ trening"
                  icon={<Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />}
                  onPress={handleFinishWorkout}
                  style={{ marginBottom: 8, backgroundColor: '#10B981' }}
                />
              )}

              <CustomButton 
                title="Edytuj ćwiczenia" 
                onPress={() => {
                  const selectedIds = workout.workoutExercises.map(we => we.exercise.id).join(',');
                  router.push(`/workouts/select-exercise?workoutId=${workout.id}&selected=${selectedIds}` as any);
                }} 
                style={styles.addExerciseButton}
                variant="secondary"
              />
            </>
          )}

          <CustomButton 
            title="Zapisz jako szablon"
            icon={<Ionicons name="bookmark-outline" size={18} color="#60A5FA" />}
            onPress={handleSaveAsTemplate}
            style={styles.saveTemplateBtn}
            variant="secondary"
          />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backIcon: { padding: 4 },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  description: {
    color: '#94A3B8',
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 18,
    textAlign: 'center',
  },
  addExerciseButton: {
    marginTop: 8,
    marginBottom: 24,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  completedBannerTitle: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '700',
  },
  completedBannerSubtext: {
    color: '#D1D5DB',
    fontSize: 13,
    marginTop: 2,
  },
  saveTemplateBtn: {
    marginTop: 8,
    marginBottom: 32,
    borderColor: 'rgba(59, 130, 246, 0.4)',
    borderWidth: 1,
  },
});
