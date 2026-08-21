import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import SetRow from './SetRow';
import { WorkoutExercise, WorkoutExerciseSet } from '../../types/workout';

interface WorkoutExerciseCardProps {
  exercise: WorkoutExercise;
  index: number;
  onAddSet: (workoutExerciseId: number, currentSets: number) => void;
  onUpdate: () => void;
}

export default function WorkoutExerciseCard({ exercise, index, onAddSet, onUpdate }: WorkoutExerciseCardProps) {
  return (
    <Card style={styles.exerciseCard}>
      <Text style={styles.exerciseName}>{index + 1}. {exercise.exercise.name}</Text>
      
      <View style={styles.setHeaders}>
        <Text style={styles.setHeaderText}>Seria</Text>
        <Text style={styles.setHeaderText}>kg</Text>
        <Text style={styles.setHeaderText}>Powt.</Text>
        <View style={{ width: 32 }} />
      </View>

      {exercise.workoutExerciseSets.map((set: WorkoutExerciseSet & { localId?: number }) => (
        <SetRow 
          key={set.localId || set.id} 
          set={set} 
          onUpdate={onUpdate} 
        />
      ))}

      <TouchableOpacity 
        style={styles.addSetButton}
        onPress={() => onAddSet(exercise.id, exercise.workoutExerciseSets.length)}
      >
        <Ionicons name="add" size={20} color="#3B82F6" />
        <Text style={styles.addSetText}>Dodaj serię</Text>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  exerciseCard: {
    marginBottom: 16,
    padding: 16,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 16,
  },
  setHeaders: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  setHeaderText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
    width: 60,
    textAlign: 'center',
  },
  addSetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 8,
  },
  addSetText: {
    color: '#3B82F6',
    fontWeight: '600',
    marginLeft: 8,
  },
});
