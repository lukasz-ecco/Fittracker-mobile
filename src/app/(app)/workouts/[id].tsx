import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { WorkoutExercise } from '../../../types/workout';
import WorkoutExerciseCard from '../../../components/workouts/WorkoutExerciseCard';
import { useWorkoutDetails } from '../../../hooks/useWorkoutDetails';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const { workout, isLoading, error, fetchWorkout, handleAddSet } = useWorkoutDetails(id as string);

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
          <View style={{ width: 28 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {workout.description ? (
            <Text style={styles.description}>{workout.description}</Text>
          ) : null}

          {workout.workoutExercises.map((we: WorkoutExercise, index: number) => (
            <WorkoutExerciseCard 
              key={we.id}
              exercise={we}
              index={index}
              onAddSet={handleAddSet}
              onUpdate={() => fetchWorkout()}
            />
          ))}

          <CustomButton 
            title="Edytuj ćwiczenia" 
            onPress={() => {
              const selectedIds = workout.workoutExercises.map(we => we.exercise.id).join(',');
              router.push(`/workouts/select-exercise?workoutId=${workout.id}&selected=${selectedIds}` as any);
            }} 
            style={styles.addExerciseButton}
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
});
