import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, BadgeVariant } from '../ui/Badge';
import { TrainingGoal } from '../../types/goal';

interface Props {
  goal: TrainingGoal;
  onEdit: (goal: TrainingGoal) => void;
  onDelete: (id: number) => void;
}

export default function GoalCard({ goal, onEdit, onDelete }: Props) {
  const getFitnessLevelText = (level: number) => {
    switch (level) {
      case 1: return 'Początkujący';
      case 2: return 'Średniozaawansowany';
      case 3: return 'Zaawansowany';
      default: return 'Nieznany';
    }
  };

  const getFitnessLevelVariant = (level: number): BadgeVariant => {
    switch (level) {
      case 1: return 'success';
      case 2: return 'warning';
      case 3: return 'danger';
      default: return 'neutral';
    }
  };

  return (
    <View style={styles.goalCard}>
      <View style={styles.goalHeader}>
        <Text style={styles.goalTitle}>{goal.goalType.label}</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={() => onEdit(goal)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="pencil-outline" size={20} color="#60A5FA" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(goal.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <Badge
        variant={getFitnessLevelVariant(goal.fitnessLevel)}
        size="md"
        label={getFitnessLevelText(goal.fitnessLevel)}
        style={{ marginBottom: 12 }}
      />

      {goal.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesText}>{goal.notes}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  goalCard: {
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
  },
  notesContainer: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#4B5563',
  },
  notesText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
