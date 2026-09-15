import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';
import { CustomButton } from '../ui/CustomButton';
import { DraftWorkoutExercise } from '../../types/workout';

interface Props {
  index: number;
  item: DraftWorkoutExercise;
  onUpdateNotes: (notes: string) => void;
  onAddSet: () => void;
  onRemoveSet: (setIndex: number) => void;
  onUpdateSet: (setIndex: number, field: 'weight' | 'reps', value: number | null) => void;
  onRemoveExercise: () => void;
}

export default function WorkoutDraftExerciseItem({
  index,
  item,
  onUpdateNotes,
  onAddSet,
  onRemoveSet,
  onUpdateSet,
  onRemoveExercise,
}: Props) {
  return (
    <View style={styles.card}>
      {/* Exercise Header */}
      <View style={styles.header}>
        <View style={styles.titleArea}>
          <Badge variant="info" size="sm" label={`#${index + 1}`} style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.exerciseName}>
              {item.exercise.name}
            </Text>
            <Text style={styles.exerciseType}>{item.exercise.type || 'Ćwiczenie siłowe'}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={onRemoveExercise} style={styles.removeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Notes Input */}
      <TextInput
        style={styles.notesInput}
        placeholder="Wskazówki techniczne / notatka (opcjonalnie)..."
        placeholderTextColor="#6B7280"
        value={item.notes || ''}
        onChangeText={onUpdateNotes}
      />

      {/* Sets Table Header */}
      <View style={styles.setsHeader}>
        <Text style={[styles.setsCol, { flex: 0.8 }]}>Seria</Text>
        <Text style={[styles.setsCol, { flex: 1.5 }]}>Ciężar (kg)</Text>
        <Text style={[styles.setsCol, { flex: 1.5 }]}>Powtórzenia</Text>
        <Text style={[styles.setsCol, { flex: 0.8, textAlign: 'center' }]}>Usuń</Text>
      </View>

      {/* Sets Rows */}
      {item.sets.map((set, sIdx) => (
        <View key={sIdx} style={styles.setRow}>
          <View style={[styles.setCell, { flex: 0.8 }]}>
            <Text style={styles.setNumText}>{set.setNumber}</Text>
          </View>

          <View style={[styles.setCell, { flex: 1.5 }]}>
            <TextInput
              style={styles.setInput}
              keyboardType="decimal-pad"
              value={set.weight !== null && set.weight !== undefined ? String(set.weight) : ''}
              onChangeText={(txt) => {
                const trimmed = txt.trim().replace(',', '.');
                if (trimmed === '') {
                  onUpdateSet(sIdx, 'weight', null);
                } else {
                  const val = parseFloat(trimmed);
                  onUpdateSet(sIdx, 'weight', isNaN(val) ? null : val);
                }
              }}
              placeholder="0"
              placeholderTextColor="#6B7280"
            />
          </View>

          <View style={[styles.setCell, { flex: 1.5 }]}>
            <TextInput
              style={styles.setInput}
              keyboardType="number-pad"
              value={set.reps ? String(set.reps) : ''}
              onChangeText={(txt) => {
                const val = parseInt(txt, 10);
                onUpdateSet(sIdx, 'reps', isNaN(val) ? 0 : val);
              }}
              placeholder="8"
              placeholderTextColor="#6B7280"
            />
          </View>

          <View style={[styles.setCell, { flex: 0.8, alignItems: 'center' }]}>
            {item.sets.length > 1 ? (
              <TouchableOpacity onPress={() => onRemoveSet(sIdx)} style={styles.deleteSetBtn}>
                <Ionicons name="close" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 18 }} />
            )}
          </View>
        </View>
      ))}

      {/* Add Set Button */}
      <CustomButton
        variant="outline"
        size="sm"
        icon={<Ionicons name="add" size={15} color="#3B82F6" />}
        title="Dodaj serię"
        onPress={onAddSet}
        style={{ marginTop: 8 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  titleArea: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  exerciseName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  exerciseType: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  removeBtn: {
    padding: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
  },
  notesInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#E2E8F0',
    fontSize: 13,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  setsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 8,
  },
  setsCol: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  setCell: {
    justifyContent: 'center',
  },
  setNumText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  setInput: {
    backgroundColor: '#374151',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4B5563',
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginHorizontal: 4,
  },
  deleteSetBtn: {
    padding: 4,
  },
});
