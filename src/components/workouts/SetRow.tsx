import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../api/client';
import { WorkoutExerciseSet } from '../../types/workout';

interface SetRowProps {
  set: WorkoutExerciseSet & { localId?: number };
  onUpdate: () => void;
}

export default function SetRow({ set, onUpdate }: SetRowProps) {
  const [weight, setWeight] = useState(set.weight.toString());
  const [reps, setReps] = useState(set.reps.toString());
  const [isCompleted, setIsCompleted] = useState(set.isCompleted);

  const handleSave = async (completedStatus?: boolean) => {
    if (set.id < 0) {
      // Jeśli ID jest tymczasowe (API jeszcze nie odpowiedziało), nie wysyłamy patcha.
      return;
    }

    const finalCompleted = completedStatus !== undefined ? completedStatus : isCompleted;
    if (completedStatus !== undefined) setIsCompleted(completedStatus);

    try {
      await apiClient.patch(`/workouts/sets/${set.id}`, {
        weight: parseFloat(weight) || 0,
        reps: parseInt(reps, 10) || 0,
        isCompleted: finalCompleted
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={[styles.setRow, isCompleted && styles.setRowCompleted]}>
      <Text style={styles.setText}>{set.setNumber}</Text>
      <TextInput 
        style={styles.setInput}
        value={weight}
        onChangeText={setWeight}
        onBlur={() => handleSave()}
        keyboardType="numeric"
        placeholder="0"
        placeholderTextColor="#9CA3AF"
      />
      <TextInput 
        style={styles.setInput}
        value={reps}
        onChangeText={setReps}
        onBlur={() => handleSave()}
        keyboardType="numeric"
        placeholder="0"
        placeholderTextColor="#9CA3AF"
      />
      <TouchableOpacity 
        style={[styles.checkButton, isCompleted && styles.checkButtonActive]}
        onPress={() => handleSave(!isCompleted)}
      >
        <Ionicons name="checkmark" size={20} color={isCompleted ? "#fff" : "#9CA3AF"} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  setRowCompleted: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  setText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    width: 24,
  },
  setInput: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    borderRadius: 8,
    padding: 8,
    width: 70,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  checkButtonActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
});
