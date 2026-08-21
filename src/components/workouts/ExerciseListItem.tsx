import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Exercise } from '../../types/workout';

interface Props {
  item: Exercise;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}

const getDifficultyColor = (diff: number) => {
  if (diff <= 2) return '#10B981';
  if (diff <= 4) return '#F59E0B';
  return '#EF4444';
};

export default function ExerciseListItem({ item, isSelected, onToggleSelect }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onToggleSelect(item.id)}
    >
      <Card style={[styles.card, isSelected && styles.cardSelected]}>
        <View style={styles.cardContent}>
          <View style={styles.textContainer}>

            <View style={styles.cardHeader}>
              <Text style={styles.exerciseName}>{item.name}</Text>
            </View>

            <View style={styles.cardFooter}>
              <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(item.difficulty) }]}>
                <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
                  Trudność: {item.difficulty}/5
                </Text>
              </View>
              <View style={styles.typeTag}>
                <Text style={styles.typeText}>{item.type}</Text>
              </View>
            </View>

          </View>
          <View style={[styles.checkbox, isSelected && styles.checkboxActive]}>
            {isSelected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: { flex: 1 },
  exerciseName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  difficultyBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  typeTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '500',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6B7280',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
});
