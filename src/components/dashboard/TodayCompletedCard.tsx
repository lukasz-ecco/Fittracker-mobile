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
            <Ionicons name="fitness-outline" size={22} color="#9CA3AF" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Aktywność Treningowa</Text>
            <Text style={styles.subText}>Brak ukończonych sesji dzisiaj</Text>
          </View>
          <Badge variant="neutral" label="Odpoczynek" />
        </View>

        <Text style={styles.emptyPrompt}>
          Jeszcze nie zarejestrowałeś dzisiaj treningu. Możesz zrealizować plan lub zacząć sesję spontaniczną.
        </Text>

        <TouchableOpacity
          style={styles.newWorkoutBtn}
          onPress={() => router.push('/workouts/new')}
          activeOpacity={0.75}
        >
          <Ionicons name="flash-outline" size={18} color="#60A5FA" />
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
          <Text style={styles.title}>Zrealizowane Dzisiaj</Text>
          <Text style={styles.subText}>
            {completedData?.count === 1 ? '1 wykonany trening' : `${completedData?.count} wykonane treningi`}
          </Text>
        </View>
        <Badge variant="success" label="Dobra robota!" icon={<Ionicons name="trophy" size={12} color="#10B981" />} />
      </View>

      {/* Pasek metryk sumarycznych w kafelkach */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <View style={styles.metricHeaderRow}>
            <View style={styles.metricIconWrap}>
              <Ionicons name="time-outline" size={15} color="#60A5FA" />
            </View>
            <Text style={styles.metricLabel}>CZAS SESJI</Text>
          </View>
          <Text style={styles.metricValue}>
            {completedData?.totalDurationMinutes || 0}
            <Text style={styles.metricUnit}> min</Text>
          </Text>
        </View>

        <View style={styles.metricCard}>
          <View style={styles.metricHeaderRow}>
            <View style={styles.metricIconWrapVolume}>
              <Ionicons name="barbell-outline" size={15} color="#A78BFA" />
            </View>
            <Text style={styles.metricLabel}>TONAŻ</Text>
          </View>
          <Text style={styles.metricValue}>
            {completedData?.totalVolumeKg ? Number(completedData.totalVolumeKg).toLocaleString('pl-PL') : '0'}
            <Text style={styles.metricUnit}> kg</Text>
          </Text>
        </View>
      </View>

      {/* Lista dzisiejszych treningów */}
      <View style={styles.workoutsList}>
        {completedData?.workouts.map((w) => (
          <TouchableOpacity
            key={w.id}
            style={styles.workoutItem}
            onPress={() => router.push(`/workouts/${w.id}`)}
            activeOpacity={0.7}
          >
            <View style={styles.workoutCheckCircle}>
              <Ionicons name="checkmark" size={14} color="#10B981" />
            </View>
            <View style={styles.workoutItemContent}>
              <Text style={styles.workoutItemName}>{w.name}</Text>
              <Text style={styles.workoutItemMeta}>
                {w.duration ? `${w.duration} min • ` : ''}{w.volume ? `${w.volume} kg` : 'Masa ciała'}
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
    padding: 18,
    borderRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  iconSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.1,
  },
  subText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  emptyPrompt: {
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 19,
    marginBottom: 14,
  },
  newWorkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    gap: 8,
  },
  newWorkoutBtnText: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '700',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    minHeight: 84,
    justifyContent: 'space-between',
  },
  metricHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  metricIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricIconWrapVolume: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(167, 139, 250, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 19,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: -0.3,
  },
  metricUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  workoutsList: {
    gap: 8,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  workoutCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  workoutItemContent: {
    flex: 1,
  },
  workoutItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F9FAFB',
  },
  workoutItemMeta: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});
