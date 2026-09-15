import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Workout } from '../../types/workout';

interface Props {
  item: Workout;
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return 'Brak daty';
  const date = new Date(dateString);
  return date.toLocaleDateString('pl-PL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export default function WorkoutListCard({ item }: Props) {
  const router = useRouter();
  const isCompleted = item.status === 'COMPLETED';
  const isInProgress = item.status === 'IN_PROGRESS';

  return (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => {
        router.push(`/workouts/${item.id}` as any);
      }}
    >
      <Card style={[styles.card, isCompleted && styles.completedCard, isInProgress && styles.inProgressCard]}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.workoutName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.workoutDate}>{formatDate(item.date)}</Text>
          </View>
          {isCompleted ? (
            <Badge
              variant="success"
              size="sm"
              icon={<Ionicons name="checkmark-circle" size={13} color="#10B981" />}
              label="Zakończony"
            />
          ) : isInProgress ? (
            <Badge
              variant="info"
              size="sm"
              icon={<Ionicons name="flash" size={13} color="#3B82F6" />}
              label="W trakcie"
            />
          ) : (
            <Badge
              variant="neutral"
              size="sm"
              label="Nowy"
            />
          )}
        </View>
        <View style={styles.cardStats}>
          {item.duration !== null && (
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={16} color="#9CA3AF" />
              <Text style={styles.statText}>{item.duration} min</Text>
            </View>
          )}
          {item.volume !== null && (
            <View style={styles.statItem}>
              <Ionicons name="barbell-outline" size={16} color="#9CA3AF" />
              <Text style={styles.statText}>{item.volume} kg</Text>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  completedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  inProgressCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  workoutName: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
  },
  workoutDate: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  cardStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    color: '#D1D5DB', // Gray 300
    fontSize: 14,
    marginLeft: 6,
  },
});
