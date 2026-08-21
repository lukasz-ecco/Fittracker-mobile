import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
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

  return (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => {
        router.push(`/workouts/${item.id}` as any);
      }}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.workoutName}>{item.name}</Text>
          <Text style={styles.workoutDate}>{formatDate(item.date)}</Text>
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  workoutName: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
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
