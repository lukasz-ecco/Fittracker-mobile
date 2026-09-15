import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkoutExerciseSet } from '../../types/workout';

interface SetsListProps {
  sets: WorkoutExerciseSet[];
  activeSetId?: number | null;
  isResting?: boolean;
  onToggleSetComplete: (set: WorkoutExerciseSet) => void;
  onSelectActiveSet?: (set: WorkoutExerciseSet) => void;
  onEditSet?: (set: WorkoutExerciseSet) => void;
  onAddSet?: () => void;
}

export function SetsList({
  sets,
  activeSetId,
  isResting = false,
  onToggleSetComplete,
  onSelectActiveSet,
  onEditSet,
  onAddSet,
}: SetsListProps) {
  // Znalezienie pierwszej nieukończonej serii (kolejnej do zrobienia)
  const nextUncompletedSet = sets.find((s) => !s.isCompleted);

  return (
    <View style={styles.setsContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wszystkie serie ({sets.length})</Text>
        {onAddSet && (
          <TouchableOpacity onPress={onAddSet} style={styles.addSetHeaderBtn} activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={18} color="#60A5FA" style={{ marginRight: 4 }} />
            <Text style={styles.addSetHeaderText}>Dodaj serię</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Pigułki postępu serii */}
      <View style={styles.progressPillsRow}>
        {sets.map((set) => {
          const isActive = set.id === activeSetId;
          const isCompleted = set.isCompleted;
          const isNextToExecute = nextUncompletedSet?.id === set.id;

          return (
            <TouchableOpacity
              key={set.id}
              style={[
                styles.pill,
                isCompleted && styles.pillCompleted,
                (isActive || isNextToExecute) && styles.pillActive,
              ]}
              onPress={() => onSelectActiveSet?.(set)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.pillText,
                  isCompleted && styles.pillTextCompleted,
                  (isActive || isNextToExecute) && styles.pillTextActive,
                ]}
              >
                {isCompleted ? `S${set.setNumber} ✔` : isNextToExecute ? `S${set.setNumber} ⚡` : `S${set.setNumber}`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Szczegółowa lista serii */}
      <View style={styles.list}>
        {sets.map((set) => {
          const isCompleted = set.isCompleted;
          const isNextToExecute = nextUncompletedSet?.id === set.id;
          const isActive = set.id === activeSetId || (!activeSetId && isNextToExecute);

          // Warunek 1: Czy można oznaczyć serię jako wykonaną (tylko kolejna seria w kolejności)
          const canMarkAsCompleted = isNextToExecute;

          // Warunek 2: Czy można odznaczyć serię (tylko ostatnia ukończona seria)
          const hasSubsequentCompleted = sets.some(
            (other) => other.setNumber > set.setNumber && other.isCompleted
          );
          const canUnmark = isCompleted && !hasSubsequentCompleted;

          const isActionAllowed = isCompleted ? canUnmark : canMarkAsCompleted;

          return (
            <TouchableOpacity
              key={set.id}
              style={[
                styles.setRow,
                isActive && styles.setRowActive,
                isCompleted && styles.setRowCompleted,
              ]}
              onPress={() => onSelectActiveSet?.(set)}
              activeOpacity={0.8}
            >
              <View style={styles.leftInfo}>
                <View
                  style={[
                    styles.setNumberBadge,
                    isCompleted && styles.setNumberBadgeCompleted,
                    isNextToExecute && styles.setNumberBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.setNumberText,
                      isCompleted && styles.setNumberTextCompleted,
                    ]}
                  >
                    {set.setNumber}
                  </Text>
                </View>
                <View>
                  <View style={styles.setHeadingRow}>
                    <Text style={styles.setNumberLabel}>Seria {set.setNumber}</Text>
                    {isNextToExecute && (
                      <View style={styles.activeTag}>
                        <Text style={styles.activeTagText}>KOLEJNA</Text>
                      </View>
                    )}
                    {isCompleted && (
                      <View style={styles.completedTag}>
                        <Text style={styles.completedTagText}>UKOŃCZONA</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.setDetails}>
                    {set.reps} powt. × {set.weight} kg
                  </Text>
                </View>
              </View>

              <View style={styles.rightActions}>
                {onEditSet && (
                  <TouchableOpacity
                    onPress={() => onEditSet(set)}
                    style={styles.actionIconBtn}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="pencil" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={() => {
                    if (isResting && !isCompleted) {
                      Alert.alert(
                        'Przerwa w toku',
                        'Trwa przerwa i regeneracja. Odpocznij przed kolejną serią lub kliknij "Pomiń" w oknie timera.'
                      );
                      return;
                    }
                    if (!isActionAllowed) {
                      if (!isCompleted) {
                        Alert.alert(
                          'Kolejność serii',
                          `Musisz najpierw wykonać Serię ${nextUncompletedSet?.setNumber || 1}.`
                        );
                      } else {
                        Alert.alert(
                          'Kolejność serii',
                          'Aby odznaczyć tę serię, najpierw odznacz późniejsze serie.'
                        );
                      }
                      return;
                    }
                    onToggleSetComplete(set);
                  }}
                  disabled={!isActionAllowed || (isResting && !isCompleted)}
                  style={[
                    styles.completeBtn,
                    (!isActionAllowed || (isResting && !isCompleted)) && { opacity: 0.35 },
                  ]}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={
                      isCompleted
                        ? 'checkmark-circle'
                        : isNextToExecute
                        ? 'ellipse-outline'
                        : 'lock-closed-outline'
                    }
                    size={isCompleted || isNextToExecute ? 28 : 22}
                    color={
                      isCompleted
                        ? '#10B981'
                        : isNextToExecute
                        ? '#60A5FA'
                        : '#64748B'
                    }
                  />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  setsContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addSetHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addSetHeaderText: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '600',
  },
  progressPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  pillActive: {
    borderColor: '#3B82F6',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  pillCompleted: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  pillText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#60A5FA',
    fontWeight: 'bold',
  },
  pillTextCompleted: {
    color: '#10B981',
  },
  list: {
    gap: 8,
  },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  setRowActive: {
    borderColor: '#3B82F6',
    backgroundColor: 'rgba(30, 58, 138, 0.25)',
  },
  setRowCompleted: {
    opacity: 0.8,
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  setNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  setNumberBadgeActive: {
    backgroundColor: '#3B82F6',
  },
  setNumberBadgeCompleted: {
    backgroundColor: 'rgba(16, 185, 129, 0.3)',
  },
  setNumberText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: 'bold',
  },
  setNumberTextCompleted: {
    color: '#34D399',
  },
  setHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  setNumberLabel: {
    color: '#94A3B8',
    fontSize: 12,
  },
  activeTag: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  activeTagText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  completedTag: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  completedTagText: {
    color: '#34D399',
    fontSize: 9,
    fontWeight: 'bold',
  },
  setDetails: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionIconBtn: {
    padding: 6,
  },
  completeBtn: {
    padding: 2,
  },
});
