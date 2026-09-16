import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { TodayCompletedSummary } from '../../types/dashboard';
import { useRouter } from 'expo-router';

interface TodayCompletedCardProps {
  completedData: TodayCompletedSummary | null;
}

export const TodayCompletedCard: React.FC<TodayCompletedCardProps> = ({ completedData }) => {
  const router = useRouter();
  const hasWorkouts = (completedData?.count || 0) > 0;

  if (!hasWorkouts) {
    return (
      <Card style={styles.card} blurIntensity={20}>
        <View style={styles.header}>
          <View style={[styles.iconCircle, styles.iconEmpty]}>
            <Ionicons name="checkbox-outline" size={22} color="#9CA3AF" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Co dzisiaj zrobiłeś</Text>
            <Text style={styles.subText}>Brak ukończonych sesji na dziś</Text>
          </View>
          <Badge variant="neutral" label="Odpoczynek" />
        </View>
        <Text style={styles.emptyPrompt}>
          Jeszcze nie zarejestrowałeś dzisiaj żadnego treningu. Zrealizuj zaplanowany dzień lub stwórz szybką jednostkę spontaniczną!
        </Text>
        <TouchableOpacity
          style={styles.newWorkoutBtn}
          onPress={() => router.push('/workouts/new')}
        >
          <Ionicons name="add" size={18} color="#60A5FA" />
          <Text style={styles.newWorkoutBtnText}>Zacznij trening spontaniczny</Text>
        </TouchableOpacity>
      </Card>
    );
  }

  return (
    <Card style={styles.card} blurIntensity={25}>
      <View style={styles.header}>
        <View style={[styles.iconCircle, styles.iconSuccess]}>
          <Ionicons name="checkmark-done" size={22} color="#10B981" />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Zrealizowane dzisiaj</Text>
          <Text style={styles.subText}>
            {completedData?.count === 1 ? '1 zrealizowany trening' : `${completedData?.count} zrealizowane treningi`}
          </Text>
        </View>
        <Badge variant="success" label="Dobra robota!" icon={<Ionicons name="trophy" size={12} color="#10B981" />} />
      </View>

      {/* Pasek metryk sumarycznych */}
      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Ionicons name="time-outline" size={18} color="#60A5FA" />
          <View>
            <Text style={styles.metricValue}>{completedData?.totalDurationMinutes || 0} min</Text>
            <Text style={styles.metricLabel}>Czas sesji</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricItem}>
          <Ionicons name="barbell-outline" size={18} color="#A78BFA" />
          <View>
            <Text style={styles.metricValue}>{completedData?.totalVolumeKg || 0} kg</Text>
            <Text style={styles.metricLabel}>Tonaż</Text>
          </View>
        </View>
      </View>

      {/* Lista dzisiejszych treningów */}
      <View style={styles.workoutsList}>
        {completedData?.workouts.map((w) => (
          <TouchableOpacity
            key={w.id}
            style={styles.workoutItem}
            onPress={() => router.push(`/workouts/${w.id}`)}
          >
            <View style={styles.workoutBullet} />
            <View style={styles.workoutItemContent}>
              <Text style={styles.workoutItemName}>{w.name}</Text>
              <Text style={styles.workoutItemMeta}>
                {w.duration ? `${w.duration} min • ` : ''}{w.volume ? `${w.volume} kg` : 'Brak ciężaru'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#6B7280" />
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconEmpty: {
    backgroundColor: 'rgba(156, 163, 175, 0.12)',
  },
  iconSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  subText: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  emptyPrompt: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 18,
    marginBottom: 12,
  },
  newWorkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    gap: 6,
  },
  newWorkoutBtnText: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  metricLabel: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  workoutsList: {
    gap: 8,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 8,
  },
  workoutBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 10,
  },
  workoutItemContent: {
    flex: 1,
  },
  workoutItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F3F4F6',
  },
  workoutItemMeta: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
