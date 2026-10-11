import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { CustomButton } from '../ui/CustomButton';
import { PlanRecommendationResponse } from '../../types/trainingPlan';
import { usePlanWorkoutLauncher } from '../../hooks/usePlanWorkoutLauncher';
import { useRouter } from 'expo-router';

interface TodayPlanCardProps {
  planData: PlanRecommendationResponse | null;
  onRefresh?: () => void;
}

export const TodayPlanCard: React.FC<TodayPlanCardProps> = ({ planData }) => {
  const router = useRouter();
  const { isStarting, startWorkoutFromPlan } = usePlanWorkoutLauncher();

  if (!planData || !planData.hasActivePlan) {
    return (
      <Card style={styles.card} blurIntensity={25}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="calendar-outline" size={24} color="#60A5FA" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.sectionTitle}>Plan Treningowy</Text>
            <Text style={styles.subText}>Brak aktywnego planu</Text>
          </View>
        </View>
        <Text style={styles.emptyDesc}>
          Ustaw swój cykl treningowy, aby aplikacja automatycznie podpowiadała dzisiejsze treningi i dni regeneracji.
        </Text>
        <CustomButton
          title="Przejdź do planów"
          variant="outline"
          size="sm"
          icon={<Ionicons name="add-circle-outline" size={18} color="#3B82F6" />}
          onPress={() => router.push('/plans')}
        />
      </Card>
    );
  }

  const { status, reason, recommendedWorkout, plan } = planData;
  const isRest = recommendedWorkout?.isRestDay;
  const activityType = recommendedWorkout?.activityType;
  const exercisesCount = recommendedWorkout?.workoutExercises?.length || 0;

  const isOverdue = status === 'OVERDUE';
  const isToday = status === 'TODAY';

  const getStatusBadge = () => {
    if (isOverdue) {
      return <Badge variant="danger" label="Zaległy trening" icon={<Ionicons name="alert-circle" size={14} color="#EF4444" />} />;
    }
    if (isRest) {
      return <Badge variant="success" label="Regeneracja" icon={<Ionicons name="bed-outline" size={14} color="#10B981" />} />;
    }
    if (isToday) {
      return <Badge variant="success" label="Dzisiaj" icon={<Ionicons name="flash" size={14} color="#10B981" />} />;
    }
    return <Badge variant="info" label="Kolejny w cyklu" icon={<Ionicons name="arrow-forward-circle" size={14} color="#3B82F6" />} />;
  };

  const getActivityIcon = () => {
    switch (activityType) {
      case 'WALK': return 'walk-outline';
      case 'CYCLING': return 'bicycle-outline';
      case 'RUNNING': return 'speedometer-outline';
      case 'SWIMMING': return 'water-outline';
      case 'FULL_REST': return 'bed-outline';
      default: return 'barbell-outline';
    }
  };

  return (
    <Card style={[styles.card, isOverdue && styles.cardOverdue]} blurIntensity={30}>
      <View style={styles.header}>
        <View style={[styles.iconCircle, isOverdue ? styles.iconOverdue : (isRest ? styles.iconRest : styles.iconWorkout)]}>
          <Ionicons
            name={getActivityIcon() as any}
            size={24}
            color={isOverdue ? '#F87171' : (isRest ? '#34D399' : '#60A5FA')}
          />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.sectionTitle} numberOfLines={1}>
            {recommendedWorkout?.name || 'Trening z planu'}
          </Text>
          <Text style={styles.planName}>Plan: {plan?.name}</Text>
        </View>
        {getStatusBadge()}
      </View>

      <Text style={styles.reasonText}>{reason}</Text>

      {isRest ? (
        <View style={styles.restBox}>
          <Ionicons name="sparkles-outline" size={20} color="#10B981" />
          <Text style={styles.restText}>
            {activityType === 'FULL_REST'
              ? 'Pełen odpoczynek! Regeneracja to kluczowy element budowania formy.'
              : `Aktywność regeneracyjna: ${recommendedWorkout?.description || 'Zadbaj o lekki ruch i dotlenienie organizmu.'}`}
          </Text>
        </View>
      ) : (
        <View style={styles.workoutMetaRow}>
          <View style={styles.metaItem}>
            <View style={styles.metaIconWrap}>
              <Ionicons name="barbell-outline" size={14} color="#60A5FA" />
            </View>
            <Text style={styles.metaText}>{exercisesCount} ćwiczeń</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <View style={styles.metaIconWrap}>
              <Ionicons name="calendar-outline" size={14} color="#A78BFA" />
            </View>
            <Text style={styles.metaText}>Dzień {recommendedWorkout?.dayNumber} cyklu</Text>
          </View>
        </View>
      )}

      {!isRest && recommendedWorkout && (
        <View style={styles.actionsRow}>
          <CustomButton
            title="Rozpocznij trening"
            variant="primary"
            size="md"
            fullWidth
            isLoading={isStarting}
            icon={<Ionicons name="play" size={18} color="#FFF" />}
            onPress={() => startWorkoutFromPlan(recommendedWorkout.id)}
          />
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 20,
  },
  cardOverdue: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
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
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  iconWorkout: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  iconRest: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  iconOverdue: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  headerTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.1,
  },
  planName: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  subText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  emptyDesc: {
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 19,
    marginBottom: 14,
  },
  reasonText: {
    fontSize: 13,
    color: '#E5E7EB',
    lineHeight: 19,
    marginBottom: 12,
  },
  restBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    gap: 10,
    marginBottom: 4,
  },
  restText: {
    flex: 1,
    fontSize: 13,
    color: '#A7F3D0',
    lineHeight: 18,
  },
  workoutMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#E5E7EB',
    fontWeight: '600',
  },
  metaDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionsRow: {
    marginTop: 2,
  },
});
