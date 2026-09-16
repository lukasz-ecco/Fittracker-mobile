import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';
import { PlanDayInput, ACTIVITY_LABELS, ActivityType } from '../../types/trainingPlan';

interface Props {
  cycleDays: number;
  days: PlanDayInput[];
}

export function RestBetweenWorkoutsIndicator({ cycleDays, days }: Props) {
  // Grupowanie aktywności po dayNumber
  const workoutsByDay = new Map<number, PlanDayInput[]>();
  for (let d = 1; d <= cycleDays; d++) {
    workoutsByDay.set(d, []);
  }
  days.forEach((day) => {
    const dNum = day.dayNumber || 1;
    const list = workoutsByDay.get(dNum) || [];
    list.push(day);
    workoutsByDay.set(dNum, list);
  });

  const workoutDays: number[] = [];
  for (let d = 1; d <= cycleDays; d++) {
    const items = workoutsByDay.get(d) || [];
    const hasWorkout = items.some((item) => !item.isRestDay && item.activityType !== 'FULL_REST');
    if (hasWorkout) {
      workoutDays.push(d);
    }
  }

  if (workoutDays.length === 0) {
    return (
      <View style={styles.hintContainer}>
        <Ionicons name="information-circle-outline" size={18} color="#60A5FA" style={{ marginRight: 8 }} />
        <Text style={styles.hintText}>
          Dodaj przynajmniej jeden dzień z treningiem siłowym, aby zobaczyć podpowiedzi przerw regeneracyjnych.
        </Text>
      </View>
    );
  }

  // Obliczenie przerw pomiędzy treningami (cyklicznie)
  const intervals: {
    fromDay: number;
    toDay: number;
    restDaysCount: number;
    activities: { name?: string; type: ActivityType }[];
  }[] = [];

  for (let i = 0; i < workoutDays.length; i++) {
    const fromDay = workoutDays[i];
    const toDay = i + 1 < workoutDays.length ? workoutDays[i + 1] : workoutDays[0];

    const restDaysCount =
      toDay > fromDay ? toDay - fromDay - 1 : cycleDays - fromDay + (toDay - 1);

    const activities: { name?: string; type: ActivityType }[] = [];
    for (let step = 1; step <= restDaysCount; step++) {
      const dNum = ((fromDay - 1 + step) % cycleDays) + 1;
      const items = workoutsByDay.get(dNum) || [];
      items.forEach((item) => {
        activities.push({
          name: item.name,
          type: (item.activityType as ActivityType) || (item.isRestDay ? 'FULL_REST' : 'WORKOUT'),
        });
      });
    }

    intervals.push({
      fromDay,
      toDay,
      restDaysCount,
      activities,
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="fitness-outline" size={18} color="#10B981" style={{ marginRight: 6 }} />
        <Text style={styles.title}>Podsumowanie przerw w cyklu</Text>
      </View>

      <Text style={styles.subtitle}>
        System podpowiada zaplanowane odstępy pomiędzy kolejnymi jednostkami treningowymi:
      </Text>

      <View style={styles.intervalList}>
        {intervals.map((interval, idx) => {
          const isNoRest = interval.restDaysCount === 0;
          return (
            <View key={idx} style={styles.intervalCard}>
              <View style={styles.intervalHeader}>
                <Text style={styles.intervalDaysText}>
                  Trening (Dzień {interval.fromDay}) ➔ Trening (Dzień {interval.toDay})
                </Text>
                <Badge
                  variant={isNoRest ? 'warning' : 'success'}
                  size="sm"
                  label={
                    isNoRest
                      ? 'Brak przerwy (dzień po dniu)'
                      : `${interval.restDaysCount} ${
                          interval.restDaysCount === 1 ? 'dzień przerwy' : 'dni przerwy'
                        }`
                  }
                />
              </View>

              {interval.activities.length > 0 ? (
                <View style={styles.activitiesRow}>
                  <Text style={styles.activitiesLabel}>W tym czasie:</Text>
                  {interval.activities.map((act, actIdx) => (
                    <View key={actIdx} style={styles.activityPill}>
                      <Text style={styles.activityPillText}>
                        {act.name || ACTIVITY_LABELS[act.type] || 'Odpoczynek'}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.noActivitiesText}>
                  {isNoRest
                    ? '💡 Podpowiedź: Trenujesz dzień po dniu. Zadbaj o różne partie mięśniowe.'
                    : 'Pełny odpoczynek i regeneracja mięśni.'}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(31, 41, 55, 0.5)',
    borderRadius: 14,
    padding: 14,
    marginVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.6)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  subtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 10,
    lineHeight: 16,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    padding: 12,
    borderRadius: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  hintText: {
    fontSize: 12,
    color: '#93C5FD',
    flex: 1,
    lineHeight: 16,
  },
  intervalList: {
    gap: 8,
  },
  intervalCard: {
    backgroundColor: 'rgba(17, 24, 39, 0.7)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(75, 85, 99, 0.3)',
  },
  intervalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  intervalDaysText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E5E7EB',
  },
  activitiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  activitiesLabel: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  activityPill: {
    backgroundColor: 'rgba(55, 65, 81, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  activityPillText: {
    fontSize: 11,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  noActivitiesText: {
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic',
    marginTop: 4,
  },
});
