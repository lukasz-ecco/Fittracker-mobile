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
import { TemplateExerciseDraft } from '../../types/workoutTemplate';

interface Props {
  index: number;
  item: TemplateExerciseDraft;
  onUpdateNotes: (notes: string) => void;
  onAddSet: () => void;
  onRemoveSet: (setIndex: number) => void;
  onUpdateSet: (setIndex: number, field: 'weight' | 'reps', value: number) => void;
  onRemoveExercise: () => void;
}

export default function TemplateExerciseItem({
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
      {/* Nagłówek ćwiczenia */}
      <View style={styles.header}>
        <View style={styles.titleArea}>
          <Badge variant="info" size="sm" label={`#${index + 1}`} style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.exerciseName} numberOfLines={1}>
              {item.exercise.name}
            </Text>
            <Text style={styles.exerciseType}>{item.exercise.type || 'Ćwiczenie siłowe'}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={onRemoveExercise} style={styles.removeBtn}>
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Wskazówki / Notatki */}
      <TextInput
        style={styles.notesInput}
        placeholder="Wskazówki techniczne (opcjonalnie)..."
        placeholderTextColor="#6B7280"
        value={item.notes || ''}
        onChangeText={onUpdateNotes}
      />

      {/* Nagłówki tabeli serii */}
      <View style={styles.setsHeader}>
        <Text style={[styles.setsCol, { flex: 0.8 }]}>Seria</Text>
        <Text style={[styles.setsCol, { flex: 1.5 }]}>Ciężar (kg)</Text>
        <Text style={[styles.setsCol, { flex: 1.5 }]}>Powtórzenia</Text>
        <Text style={[styles.setsCol, { flex: 0.8, textAlign: 'center' }]}>Usuń</Text>
      </View>

      {/* Wiersze serii */}
      {item.sets.map((set, sIdx) => (
        <View key={sIdx} style={styles.setRow}>
          <View style={[styles.setCell, { flex: 0.8 }]}>
            <Text style={styles.setNumText}>{set.setNumber}</Text>
          </View>

          <View style={[styles.setCell, { flex: 1.5 }]}>
            <TextInput
              style={styles.setInput}
              keyboardType="decimal-pad"
              value={set.weight ? String(set.weight) : ''}
              onChangeText={(txt) => {
                const val = parseFloat(txt.replace(',', '.')) || 0;
                onUpdateSet(sIdx, 'weight', val);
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
                const val = parseInt(txt, 10) || 0;
                onUpdateSet(sIdx, 'reps', val);
              }}
              placeholder="10"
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

      {/* Przycisk dodania serii */}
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
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#F9FAFB',
    fontSize: 13,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  setsHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 8,
  },
  setsCol: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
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
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
  setInput: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    textAlign: 'center',
  },
  deleteSetBtn: {
    padding: 4,
  },
});
