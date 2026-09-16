import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { CustomButton } from '../ui/CustomButton';
import { PlanRecommendationResponse } from '../../types/trainingPlan';
import { FullWorkout } from '../../types/workout';
import PlanWorkoutPickerModal from './PlanWorkoutPickerModal';

interface Props {
  recommendation: PlanRecommendationResponse;
  onStartWorkout: (workoutId: number) => void;
  onLoadToDraft?: (workout: FullWorkout) => void;
  isStarting?: boolean;
}

export default function PlanWorkoutRecommendationCard({
  recommendation,
  onStartWorkout,
  onLoadToDraft,
  isStarting,
}: Props) {
  const [isPickerVisible, setIsPickerVisible] = useState(false);

  const { plan, status, reason, recommendedWorkout, allPlanWorkouts } = recommendation;

  if (!recommendedWorkout || !plan) {
    return null;
  }

  const isOverdue = status === 'OVERDUE';
  const isToday = status === 'TODAY';

  const badgeVariant = isOverdue ? 'danger' : isToday ? 'success' : 'info';
  const badgeIcon = isOverdue
    ? 'alert-circle'
    : isToday
    ? 'flash'
    : 'calendar';
  const badgeLabel = isOverdue
    ? 'Zaległy trening'
    : isToday
    ? 'Dzisiejszy trening'
    : 'Kolejny w cyklu';

  const exercises = recommendedWorkout.workoutExercises || [];

  return (
    <Card
      style={[
        styles.card,
        isOverdue && styles.overdueCard,
        isToday && styles.todayCard,
      ]}
    >
      {/* Header z plakietkami */}
      <View style={styles.headerRow}>
        <View style={styles.planInfo}>
          <Text style={styles.planTitle} numberOfLines={1}>
            {plan.name}
          </Text>
          <Text style={styles.dayLabel}>
            Dzień {recommendedWorkout.dayNumber} z {plan.cycleDays || 7}
          </Text>
        </View>

        <Badge
          variant={badgeVariant}
          size="sm"
          icon={<Ionicons name={badgeIcon as any} size={13} color="#FFFFFF" />}
          label={badgeLabel}
        />
      </View>

      {/* Nazwa treningu */}
      <Text style={styles.workoutName}>{recommendedWorkout.name}</Text>

      {/* Podpowiedź / powód */}
      {reason ? (
        <View style={[styles.reasonBox, isOverdue && styles.overdueReasonBox]}>
          <Ionicons
            name={isOverdue ? 'warning-outline' : 'information-circle-outline'}
            size={16}
            color={isOverdue ? '#EF4444' : '#60A5FA'}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.reasonText, isOverdue && styles.overdueReasonText]}>
            {reason}
          </Text>
        </View>
      ) : null}

      {/* Podgląd ćwiczeń */}
      {exercises.length > 0 && (
        <View style={styles.exerciseList}>
          {exercises.slice(0, 3).map((we, idx) => (
            <View key={we.id || idx} style={styles.exerciseItem}>
              <View style={styles.dot} />
              <Text style={styles.exerciseName} numberOfLines={1}>
                {we.exercise.name}
              </Text>
              <Text style={styles.setsText}>
                {we.workoutExerciseSets?.length || 0} serii
              </Text>
            </View>
          ))}
          {exercises.length > 3 && (
            <Text style={styles.moreText}>
              + jeszcze {exercises.length - 3} ćwiczenia...
            </Text>
          )}
        </View>
      )}

      {/* Przyciski akcji */}
      <View style={styles.actionSection}>
        <CustomButton
          title="Rozpocznij ten trening"
          icon={<Ionicons name="play" size={18} color="#FFFFFF" />}
          size="md"
          variant="primary"
          isLoading={isStarting}
          onPress={() => onStartWorkout(recommendedWorkout.id)}
          style={[styles.startBtn, isOverdue && styles.overdueStartBtn]}
        />

        <View style={styles.secondaryActionsRow}>
          {allPlanWorkouts && allPlanWorkouts.length > 1 && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => setIsPickerVisible(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="list-outline" size={15} color="#93C5FD" style={{ marginRight: 5 }} />
              <Text style={styles.secondaryBtnText}>Inny dzień z planu</Text>
            </TouchableOpacity>
          )}

          {onLoadToDraft && (
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => onLoadToDraft(recommendedWorkout)}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={15} color="#93C5FD" style={{ marginRight: 5 }} />
              <Text style={styles.secondaryBtnText}>Wczytaj do edycji</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Modal wyboru innego dnia */}
      {allPlanWorkouts && (
        <PlanWorkoutPickerModal
          visible={isPickerVisible}
          planName={plan.name}
          workouts={allPlanWorkouts}
          onClose={() => setIsPickerVisible(false)}
          onStartWorkout={onStartWorkout}
          onLoadToDraft={onLoadToDraft}
          isStarting={isStarting}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
  },
  overdueCard: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
  },
  todayCard: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  planInfo: {
    flex: 1,
    marginRight: 10,
  },
  planTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#93C5FD',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  workoutName: {
    fontSize: 19,
    fontWeight: '700',
    color: '#F9FAFB',
    marginTop: 8,
  },
  reasonBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
  },
  overdueReasonBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  reasonText: {
    fontSize: 12,
    color: '#BFDBFE',
    flex: 1,
    lineHeight: 16,
  },
  overdueReasonText: {
    color: '#FCA5A5',
    fontWeight: '600',
  },
  exerciseList: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 6,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#60A5FA',
    marginRight: 8,
  },
  exerciseName: {
    fontSize: 13,
    color: '#E2E8F0',
    flex: 1,
  },
  setsText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  moreText: {
    fontSize: 11,
    color: '#60A5FA',
    marginTop: 2,
  },
  actionSection: {
    marginTop: 16,
  },
  startBtn: {
    backgroundColor: '#3B82F6',
  },
  overdueStartBtn: {
    backgroundColor: '#DC2626',
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  secondaryBtnText: {
    fontSize: 12,
    color: '#93C5FD',
    fontWeight: '600',
  },
});
