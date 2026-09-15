import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import { FullWorkout } from '../../types/workout';

interface Props {
  workout: FullWorkout;
  dayIndex: number;
  isReadOnly?: boolean;
  onEdit?: (workout: FullWorkout) => void;
}

export default function PlanDayCard({ workout, dayIndex, isReadOnly, onEdit }: Props) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const isRest = workout.isRestDay;
  const dayNumber = workout.dayNumber || dayIndex + 1;
  const exerciseCount = workout.workoutExercises ? workout.workoutExercises.length : 0;

  const handleEdit = () => {
    if (onEdit) {
      onEdit(workout);
    } else {
      router.push(`/workouts/${workout.id}`);
    }
  };

  if (isRest) {
    return (
      <Card style={styles.restCard}>
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <View style={styles.restIconCircle}>
              <Ionicons name="leaf" size={18} color="#10B981" />
            </View>
            <View>
              <Text style={styles.dayLabel}>Dzień {dayNumber}</Text>
              <Text style={styles.restTitle}>{workout.name || 'Dzień regeneracji'}</Text>
            </View>
          </View>
          <Badge variant="success" size="sm" label="REST DAY" />
        </View>

        {workout.description ? (
          <View style={styles.notesContainer}>
            <Ionicons name="information-circle-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
            <Text style={styles.notesText}>{workout.description}</Text>
          </View>
        ) : (
          <Text style={styles.defaultRestHint}>Zregeneruj siły, zadbaj o sen, nawodnienie i lekką aktywność.</Text>
        )}

        {!isReadOnly && (
          <View style={styles.footerRow}>
            <CustomButton
              variant="outline"
              size="sm"
              icon={<Ionicons name="create-outline" size={14} color="#10B981" />}
              title="Edytuj dzień"
              textStyle={{ color: '#10B981' }}
              style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}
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
          <View>
            <Text style={styles.dayLabel}>Dzień {dayNumber}</Text>
            <Text style={styles.workoutTitle}>{workout.name}</Text>
          </View>
        </View>
        <Badge
          variant="info"
          size="sm"
          label={`${exerciseCount} ${exerciseCount === 1 ? 'ćwiczenie' : exerciseCount < 5 ? 'ćwiczenia' : 'ćwiczeń'}`}
        />
      </View>

      {workout.description && (
        <View style={styles.notesContainer}>
          <Ionicons name="document-text-outline" size={16} color="#9CA3AF" style={{ marginRight: 6 }} />
          <Text style={styles.notesText}>{workout.description}</Text>
        </View>
      )}

      {workout.workoutExercises && workout.workoutExercises.length > 0 && (
        <View style={styles.exercisePreviewList}>
          {(isExpanded ? workout.workoutExercises : workout.workoutExercises.slice(0, 3)).map(
            (we, idx) => (
              <View key={we.id || idx} style={styles.exerciseItemRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.exerciseItemName} numberOfLines={1}>
                  {we.exercise.name}
                </Text>
                <Text style={styles.exerciseSetsInfo}>
                  {we.workoutExerciseSets?.length || 0} serii
                </Text>
              </View>
            )
          )}
          {workout.workoutExercises.length > 3 && (
            <TouchableOpacity
              style={styles.expandToggleBtn}
              onPress={() => setIsExpanded((prev) => !prev)}
              activeOpacity={0.7}
            >
              <Text style={styles.moreExercisesText}>
                {isExpanded
                  ? 'Zwiń ćwiczenia'
                  : `+ ${workout.workoutExercises.length - 3} więcej ćwiczeń...`}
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
  restIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
