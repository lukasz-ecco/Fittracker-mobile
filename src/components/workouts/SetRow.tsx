import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../api/client';
import { WorkoutExerciseSet } from '../../types/workout';

interface SetRowProps {
  set: WorkoutExerciseSet & { localId?: number };
  onUpdate: () => void;
  isReadOnly?: boolean;
}

export default function SetRow({ set, onUpdate, isReadOnly = false }: SetRowProps) {
  const [weight, setWeight] = useState(set.weight.toString());
  const [reps, setReps] = useState(set.reps.toString());
  const [pendingSave, setPendingSave] = useState(false);

  const handleSave = async () => {
    if (isReadOnly) return;
    if (set.id < 0) {
      // Jeśli ID jest tymczasowe (API jeszcze nie odpowiedziało), oznaczamy jako oczekujące
      setPendingSave(true);
      return;
    }

    try {
      await apiClient.patch(`/workouts/sets/${set.id}`, {
        weight: parseFloat(weight) || 0,
        reps: parseInt(reps, 10) || 0,
      });
      setPendingSave(false);
    } catch (e) {
      console.error(e);
    }
  };

  React.useEffect(() => {
    if (!isReadOnly && set.id > 0 && pendingSave) {
      handleSave();
    }
  }, [set.id, isReadOnly]);

  if (isReadOnly) {
    return (
      <View style={[styles.setRow, styles.readOnlyRow]}>
        <Text style={styles.setText}>{set.setNumber}</Text>
        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>{set.weight} kg</Text>
        </View>
        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyText}>{set.reps}</Text>
        </View>
        <View style={styles.statusBox}>
          {set.isCompleted ? (
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          ) : (
            <Ionicons name="remove-circle-outline" size={20} color="#64748B" />
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.setRow}>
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
      <View style={{ width: 32 }} />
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
  readOnlyRow: {
    backgroundColor: '#1E293B',
    opacity: 0.95,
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
  readOnlyBox: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingVertical: 8,
    width: 75,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  readOnlyText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
  },
  statusBox: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
