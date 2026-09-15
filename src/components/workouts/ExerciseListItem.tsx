import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge, BadgeVariant } from '../ui/Badge';
import { Exercise } from '../../types/workout';
import { getMediaUrl } from '../../utils/media';

interface Props {
  item: Exercise;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}

export default function ExerciseListItem({ item, isSelected, onToggleSelect }: Props) {
  const gifUrl = getMediaUrl(item.gifUrl);
  const diffVariant: BadgeVariant =
    item.difficulty <= 2 ? 'success' : item.difficulty <= 4 ? 'warning' : 'danger';

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onToggleSelect(item.id)}
    >
      <Card style={[styles.card, isSelected && styles.cardSelected]}>
        <View style={styles.cardContent}>
          {gifUrl ? (
            <Image
              source={{ uri: gifUrl }}
              style={styles.exerciseImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="barbell-outline" size={24} color="#6B7280" />
            </View>
          )}

          <View style={styles.textContainer}>
            <View style={styles.cardHeader}>
              <Text style={styles.exerciseName} numberOfLines={2}>{item.name}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Badge variant={diffVariant} size="sm" label={`Trudność: ${item.difficulty}/5`} />
              {item.type ? <Badge variant="info" size="sm" label={item.type} /> : null}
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
    padding: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginRight: 12,
  },
  imagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  cardHeader: {
    marginBottom: 4,
  },
  exerciseName: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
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
