import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import { Workout } from '../../types/workout';

interface Props {
  item: Workout;
  onSaveAsTemplate?: (workoutId: number) => void;
}

const formatDateTime = (dateString: string | null) => {
  if (!dateString) return 'Brak daty';
  const date = new Date(dateString);
  const dateFormatted = date.toLocaleDateString('pl-PL', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timeFormatted = date.toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dateFormatted} • ${timeFormatted}`;
};

export default function HistoryWorkoutCard({ item, onSaveAsTemplate }: Props) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);

  const exercises = item.workoutExercises || [];
  const exerciseCount = exercises.length;
  const totalCompletedSets = exercises.reduce((acc, ex) => {
    return acc + (ex.workoutExerciseSets ? ex.workoutExerciseSets.filter((s) => s.isCompleted).length : 0);
  }, 0);
  const totalSetsCount = exercises.reduce((acc, ex) => {
    return acc + (ex.workoutExerciseSets ? ex.workoutExerciseSets.length : 0);
  }, 0);

  const isFromPlan = Boolean(item.trainingPlanId);

  return (
    <Card style={styles.card}>
      {/* Górny wiersz: Data oraz Plakietka źródła (Z planu vs Spontaniczny) */}
      <View style={styles.topRow}>
        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
          <Text style={styles.dateText}>{formatDateTime(item.date)}</Text>
        </View>

        {isFromPlan ? (
          <Badge
            variant="success"
            size="sm"
            icon={<Ionicons name="git-branch-outline" size={12} color="#10B981" />}
            label={`${item.trainingPlanName ? `Plan: ${item.trainingPlanName}` : 'Z Planu'}${item.dayNumber ? ` • Dzień ${item.dayNumber}` : ''}`}
          />
        ) : (
          <Badge
            variant="purple"
            size="sm"
            icon={<Ionicons name="flash-outline" size={12} color="#C084FC" />}
            label="Trening spontaniczny"
          />
        )}
      </View>

      {/* Tytuł treningu i odznaka ukończenia */}
      <View style={styles.titleRow}>
        <Text style={styles.workoutTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Badge
          variant="success"
          size="sm"
          icon={<Ionicons name="checkmark-circle" size={12} color="#10B981" />}
          label="Zakończony"
        />
      </View>

      {/* Szybkie metryki (KPI): Czas, Objętość, Ćwiczenia, Serie */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Ionicons name="time-outline" size={16} color="#60A5FA" />
          <View style={styles.metricTextGroup}>
            <Text style={styles.metricValue}>{item.duration !== null ? `${item.duration} min` : '—'}</Text>
            <Text style={styles.metricLabel}>Czas trwania</Text>
          </View>
        </View>

        <View style={styles.metricBox}>
          <Ionicons name="barbell-outline" size={16} color="#F59E0B" />
          <View style={styles.metricTextGroup}>
            <Text style={styles.metricValue}>
              {item.volume !== null ? `${Math.round(item.volume).toLocaleString('pl-PL')} kg` : '0 kg'}
            </Text>
            <Text style={styles.metricLabel}>Tonaż</Text>
          </View>
        </View>

        <View style={styles.metricBox}>
          <Ionicons name="fitness-outline" size={16} color="#34D399" />
          <View style={styles.metricTextGroup}>
            <Text style={styles.metricValue}>{exerciseCount}</Text>
            <Text style={styles.metricLabel}>Ćwiczeń</Text>
          </View>
        </View>

        <View style={styles.metricBox}>
          <Ionicons name="layers-outline" size={16} color="#C084FC" />
          <View style={styles.metricTextGroup}>
            <Text style={styles.metricValue}>
              {totalCompletedSets > 0 ? `${totalCompletedSets}` : `${totalSetsCount}`}
            </Text>
            <Text style={styles.metricLabel}>Serii</Text>
          </View>
        </View>
      </View>

      {/* Notatki do treningu jeśli są */}
      {item.notes || (item as any).description ? (
        <View style={styles.workoutNotesBox}>
          <Ionicons name="chatbubble-ellipses-outline" size={14} color="#9CA3AF" style={{ marginTop: 2 }} />
          <Text style={styles.workoutNotesText}>{item.notes || (item as any).description}</Text>
        </View>
      ) : null}

      {/* Sekcja: Wykonane ćwiczenia i serie */}
      {exercises.length > 0 && (
        <View style={styles.exercisesSection}>
          <View style={styles.exercisesSectionHeader}>
            <Text style={styles.exercisesSectionTitle}>Wykonane ćwiczenia i obciążenia:</Text>
            {exercises.length > 2 && (
              <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} style={styles.toggleExpandHeaderBtn}>
                <Text style={styles.toggleExpandText}>
                  {isExpanded ? 'Zwiń listę' : `Wszystkie (${exercises.length})`}
                </Text>
                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={14} color="#60A5FA" />
              </TouchableOpacity>
            )}
          </View>

          {(isExpanded ? exercises : exercises.slice(0, 2)).map((we, idx) => {
            const sets = we.workoutExerciseSets || [];
            const maxWeight = sets.reduce((max, s) => (s.weight > max ? s.weight : max), 0);

            return (
              <View key={we.id || idx} style={styles.exerciseCard}>
                <View style={styles.exerciseCardHeader}>
                  <View style={styles.exerciseNameRow}>
                    <View style={styles.exerciseBullet} />
                    <Text style={styles.exerciseName} numberOfLines={1}>
                      {we.exercise.name}
                    </Text>
                  </View>
                  {maxWeight > 0 && (
                    <Badge
                      variant="warning"
                      size="sm"
                      label={`Max: ${maxWeight} kg`}
                    />
                  )}
                </View>

                {/* Serie dla danego ćwiczenia */}
                <View style={styles.setsFlow}>
                  {sets.map((s) => (
                    <View
                      key={s.id || s.setNumber}
                      style={[styles.setChip, s.isCompleted && styles.completedSetChip]}
                    >
                      <Text style={styles.setNumberText}>S{s.setNumber}:</Text>
                      <Text style={styles.setDetailText}>
                        {s.reps} × {s.weight} kg
                      </Text>
                      {s.isDropSet && <Text style={styles.dropSetBadge}>DROP</Text>}
                    </View>
                  ))}
                </View>

                {we.notes ? <Text style={styles.exerciseNoteText}>Notatka: {we.notes}</Text> : null}
              </View>
            );
          })}

          {/* Przycisk rozwijania jeśli jest więcej ćwiczeń */}
          {!isExpanded && exercises.length > 2 && (
            <TouchableOpacity
              style={styles.moreExercisesBtn}
              onPress={() => setIsExpanded(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.moreExercisesBtnText}>
                + Zobacz jeszcze {exercises.length - 2} {exercises.length - 2 === 1 ? 'ćwiczenie' : 'ćwiczenia'} z tego treningu...
              </Text>
              <Ionicons name="chevron-down" size={14} color="#60A5FA" />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Dolny pasek akcji: Szczegóły / Zapisz jako szablon */}
      <View style={styles.footerRow}>
        {onSaveAsTemplate && (
          <CustomButton
            title="Zapisz jako szablon"
            variant="glass"
            size="sm"
            icon={<Ionicons name="bookmark-outline" size={14} color="#9CA3AF" />}
            onPress={() => onSaveAsTemplate(item.id)}
          />
        )}

        <CustomButton
          title="Pełny podgląd"
          variant="outline"
          size="sm"
          icon={<Ionicons name="chevron-forward" size={14} color="#3B82F6" />}
          iconPosition="right"
          onPress={() => router.push(`/workouts/${item.id}` as any)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
    backgroundColor: '#1E293B',
    borderRadius: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  workoutTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  metricsGrid: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  metricBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricTextGroup: {
    justifyContent: 'center',
  },
  metricValue: {
    color: '#F9FAFB',
    fontSize: 13,
    fontWeight: '700',
  },
  metricLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    marginTop: 1,
  },
  workoutNotesBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  workoutNotesText: {
    color: '#D1D5DB',
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
  exercisesSection: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  exercisesSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  exercisesSectionTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  toggleExpandHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleExpandText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '600',
  },
  exerciseCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  exerciseCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  exerciseNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  exerciseBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3B82F6',
  },
  exerciseName: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  setsFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  setChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  completedSetChip: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
  },
  setNumberText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '600',
  },
  setDetailText: {
    color: '#F9FAFB',
    fontSize: 11,
    fontWeight: '700',
  },
  dropSetBadge: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '800',
    marginLeft: 2,
  },
  exerciseNoteText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4,
  },
  moreExercisesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 4,
    marginTop: 2,
  },
  moreExercisesBtnText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
});
