import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import { FullWorkout } from '../../types/workout';
import { ActivityType, ACTIVITY_LABELS, ACTIVITY_ICONS, PlanDay } from '../../types/trainingPlan';
import ProgressionBadge from './ProgressionBadge';

interface Props {
  day?: PlanDay;
  workout?: FullWorkout | PlanDay;
  dayIndex: number;
  isReadOnly?: boolean;
  onEdit?: (item: any) => void;
  onConfigureProgression?: (exercise: any) => void;
}

export default function PlanDayCard({
  day,
  workout,
  dayIndex,
  isReadOnly,
  onEdit,
  onConfigureProgression,
}: Props) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const currentDay = day || workout;
  if (!currentDay) return null;

  const isRest = currentDay.isRestDay;
  const dayNumber = currentDay.dayNumber || dayIndex + 1;
  const exercises = (currentDay as any).exercises || (currentDay as any).workoutExercises || [];
  const exerciseCount = exercises.length;
  const actType = (currentDay.activityType as ActivityType) || (isRest ? 'FULL_REST' : 'WORKOUT');
  const isActiveRecovery = isRest && actType !== 'FULL_REST';
  const iconName = (ACTIVITY_ICONS[actType] || (isRest ? 'leaf' : 'barbell')) as any;

  const handleEdit = () => {
    if (onEdit) {
      onEdit(currentDay);
    } else {
      router.push(`/workouts/${currentDay.id}`);
    }
  };

  if (isRest) {
    return (
      <Card style={[styles.restCard, isActiveRecovery && styles.activeRecoveryCard]}>
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <View
              style={[
                styles.iconCircle,
                isActiveRecovery ? styles.activeRecoveryIconCircle : styles.restIconCircle,
              ]}
            >
              <Ionicons
                name={iconName}
                size={18}
                color={isActiveRecovery ? '#F59E0B' : '#10B981'}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.dayLabel}>Dzień {dayNumber}</Text>
              <Text style={styles.restTitle}>
                {currentDay.name || (isActiveRecovery ? ACTIVITY_LABELS[actType] : 'Dzień regeneracji')}
              </Text>
            </View>
          </View>
          <Badge
            variant={isActiveRecovery ? 'warning' : 'success'}
            size="sm"
            label={isActiveRecovery ? ACTIVITY_LABELS[actType] : 'REST DAY'}
          />
        </View>

        {/* Metryki lekkiej aktywności */}
        {isActiveRecovery && (currentDay.plannedDurationMinutes || currentDay.plannedDistanceKm) && (
          <View style={styles.metaRow}>
            {currentDay.plannedDurationMinutes && (
              <View style={styles.metaChip}>
                <Ionicons name="time-outline" size={13} color="#D1D5DB" style={{ marginRight: 4 }} />
                <Text style={styles.metaChipText}>{currentDay.plannedDurationMinutes} min</Text>
              </View>
            )}
            {currentDay.plannedDistanceKm && (
              <View style={styles.metaChip}>
                <Ionicons name="navigate-outline" size={13} color="#D1D5DB" style={{ marginRight: 4 }} />
                <Text style={styles.metaChipText}>{currentDay.plannedDistanceKm} km</Text>
              </View>
            )}
          </View>
        )}

        {currentDay.description ? (
          <View style={styles.notesContainer}>
            <Ionicons name="information-circle-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
            <Text style={styles.notesText}>{currentDay.description}</Text>
          </View>
        ) : (
          <Text style={styles.defaultRestHint}>
            {isActiveRecovery
              ? 'Lekka aktywność wspierająca regenerację i przepływ krwi.'
              : 'Zregeneruj siły, zadbaj o sen, nawodnienie i pełny wypoczynek.'}
          </Text>
        )}

        {!isReadOnly && (
          <View style={styles.footerRow}>
            <CustomButton
              variant="outline"
              size="sm"
              icon={<Ionicons name="create-outline" size={14} color={isActiveRecovery ? '#F59E0B' : '#10B981'} />}
              title="Edytuj dzień"
              textStyle={{ color: isActiveRecovery ? '#F59E0B' : '#10B981' }}
              style={{ borderColor: isActiveRecovery ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)' }}
              onPress={handleEdit}
            />
          </View>
        )}
      </Card>
    );
  }

  return (
    <Card style={styles.workoutCard}>
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <View style={styles.workoutIconCircle}>
            <Ionicons name="barbell" size={18} color="#3B82F6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.dayLabel}>Dzień {dayNumber}</Text>
            <Text style={styles.workoutTitle}>{currentDay.name}</Text>
          </View>
        </View>
        <Badge
          variant="info"
          size="sm"
          label={`${exerciseCount} ${exerciseCount === 1 ? 'ćwiczenie' : exerciseCount < 5 ? 'ćwiczenia' : 'ćwiczeń'}`}
        />
      </View>

      {currentDay.description && (
        <View style={styles.notesContainer}>
          <Ionicons name="document-text-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
          <Text style={styles.notesText}>{currentDay.description}</Text>
        </View>
      )}

      {exercises && exercises.length > 0 && (
        <View style={styles.exercisePreviewList}>
          {(isExpanded ? exercises : exercises.slice(0, 3)).map(
            (we: any, idx: number) => {
              const sets = we.sets || we.workoutExerciseSets || [];
              return (
                <View key={we.id || idx} style={styles.exerciseItemRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.exerciseItemName} numberOfLines={1}>
                    {we.exercise?.name}
                  </Text>
                  <Text style={styles.exerciseSetsInfo}>
                    {sets.length} serii
                  </Text>
                  {onConfigureProgression ? (
                    <View style={{ marginLeft: 8 }}>
                      <ProgressionBadge
                        progression={we.progression}
                        onPress={() => onConfigureProgression(we)}
                      />
                    </View>
                  ) : null}
                </View>
              );
            }
          )}
          {exercises.length > 3 && (
            <TouchableOpacity
              style={styles.expandToggleBtn}
              onPress={() => setIsExpanded((prev) => !prev)}
              activeOpacity={0.7}
            >
              <Text style={styles.moreExercisesText}>
                {isExpanded
                  ? 'Zwiń ćwiczenia'
                  : `+ ${exercises.length - 3} więcej ćwiczeń...`}
              </Text>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={14}
                color="#60A5FA"
              />
            </TouchableOpacity>
          )}
        </View>
      )}

      {!isReadOnly && (
        <View style={styles.footerRow}>
          <CustomButton
            variant="outline"
            size="sm"
            icon={<Ionicons name="create-outline" size={14} color="#3B82F6" />}
            title="Edytuj dzień"
            onPress={handleEdit}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  restCard: {
    marginBottom: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  activeRecoveryCard: {
    borderLeftColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
  },
  workoutCard: {
    marginBottom: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  restIconCircle: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  activeRecoveryIconCircle: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  workoutIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dayLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  restTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  workoutTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(55, 65, 81, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaChipText: {
    fontSize: 12,
    color: '#E5E7EB',
    fontWeight: '600',
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  notesText: {
    color: '#D1D5DB',
    fontSize: 13,
    flex: 1,
  },
  defaultRestHint: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 8,
    fontStyle: 'italic',
  },
  exercisePreviewList: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 6,
  },
  exerciseItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#3B82F6',
    marginRight: 8,
  },
  exerciseItemName: {
    color: '#E5E7EB',
    fontSize: 13,
    flex: 1,
  },
  exerciseSetsInfo: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  expandToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingVertical: 4,
    marginLeft: 13,
    alignSelf: 'flex-start',
  },
  moreExercisesText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
});
