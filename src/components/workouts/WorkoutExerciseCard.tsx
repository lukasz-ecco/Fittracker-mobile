import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import SetRow from './SetRow';
import { WorkoutExercise, WorkoutExerciseSet } from '../../types/workout';

interface WorkoutExerciseCardProps {
  exercise: WorkoutExercise;
  index: number;
  isReadOnly?: boolean;
  onAddSet: (workoutExerciseId: number, currentSets: number) => void;
  onUpdate: () => void;
}

export default function WorkoutExerciseCard({ exercise, index, isReadOnly = false, onAddSet, onUpdate }: WorkoutExerciseCardProps) {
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
          isReadOnly={isReadOnly}
          onUpdate={onUpdate} 
        />
      ))}

      {!isReadOnly && (
        <CustomButton
          variant="outline"
          size="sm"
          icon={<Ionicons name="add" size={16} color="#3B82F6" />}
          title="Dodaj serię"
          onPress={() => onAddSet(exercise.id, exercise.workoutExerciseSets.length)}
          style={{ marginTop: 8 }}
        />
      )}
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
});
