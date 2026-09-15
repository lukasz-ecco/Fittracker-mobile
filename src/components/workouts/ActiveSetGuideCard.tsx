import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { WorkoutExerciseSet } from '../../types/workout';

interface ActiveSetGuideCardProps {
  activeSet: WorkoutExerciseSet | null;
  totalSets: number;
  completedSetsCount: number;
  allSetsCompleted: boolean;
  isResting?: boolean;
  isEligibleToFinish?: boolean;
  nextSetNumberToExecute?: number;
  onFinishSet: (set: WorkoutExerciseSet) => void;
  onEditSet: (set: WorkoutExerciseSet) => void;
  onNextExercise: () => void;
  isLastExercise: boolean;
  onFinishWorkout: () => void;
}

export function ActiveSetGuideCard({
  activeSet,
  totalSets,
  completedSetsCount,
  allSetsCompleted,
  isResting = false,
  isEligibleToFinish = true,
  nextSetNumberToExecute,
  onFinishSet,
  onEditSet,
  onNextExercise,
  isLastExercise,
  onFinishWorkout,
}: ActiveSetGuideCardProps) {
  if (allSetsCompleted || !activeSet) {
    return (
      <View style={styles.completedCard}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark-done-circle" size={48} color="#10B981" />
        </View>
        <Text style={styles.completedTitle}>Wszystkie serie ukończone! 🎉</Text>
        <Text style={styles.completedSubtitle}>
          Świetna robota! Wykonałeś {completedSetsCount} z {totalSets} serii.
        </Text>

        <View style={styles.completedActions}>
          {!isLastExercise ? (
            <CustomButton
              title="Następne ćwiczenie"
              onPress={onNextExercise}
              style={{ backgroundColor: '#3B82F6', marginTop: 12 }}
              icon={<Ionicons name="arrow-forward" size={20} color="#FFF" />}
            />
          ) : (
            <CustomButton
              title="Zakończ trening"
              onPress={onFinishWorkout}
              style={{ backgroundColor: '#10B981', marginTop: 12 }}
              icon={<Ionicons name="trophy" size={20} color="#FFF" />}
            />
          )}
        </View>
      </View>
    );
  }

  // Ustalenie stanu przycisku akcji
  let buttonTitle = 'Zakończ serię';
  let buttonDisabled = false;
  let buttonIcon = <Ionicons name="checkmark-circle" size={24} color="#FFF" />;
  let buttonCustomStyle = styles.finishSetBtn;

  if (activeSet.isCompleted) {
    buttonTitle = `Seria ${activeSet.setNumber} ukończona ✔`;
    buttonDisabled = true;
    buttonIcon = <Ionicons name="checkmark-done" size={22} color="#10B981" />;
    buttonCustomStyle = styles.finishSetBtnCompleted;
  } else if (!isEligibleToFinish) {
    buttonTitle = `Najpierw wykonaj Serię ${nextSetNumberToExecute || 1}`;
    buttonDisabled = true;
    buttonIcon = <Ionicons name="lock-closed-outline" size={20} color="#94A3B8" />;
    buttonCustomStyle = styles.finishSetBtnDisabled;
  } else if (isResting) {
    buttonTitle = 'Trwa przerwa (odpocznij)';
    buttonDisabled = true;
    buttonIcon = <Ionicons name="hourglass-outline" size={20} color="#94A3B8" />;
    buttonCustomStyle = styles.finishSetBtnDisabled;
  }

  return (
    <View style={styles.guideCard}>
      {/* Pasek statusu serii */}
      <View style={styles.headerRow}>
        <View style={styles.setTag}>
          <Ionicons name="barbell-outline" size={16} color="#60A5FA" style={{ marginRight: 6 }} />
          <Text style={styles.setTagText}>
            SERIA {activeSet.setNumber} Z {totalSets}
          </Text>
        </View>
        <Text style={styles.progressText}>
          {completedSetsCount}/{totalSets} ukończone
        </Text>
      </View>

      {/* Komunikat prowadzący */}
      <Text style={styles.instructionTitle}>
        {activeSet.isCompleted ? (
          <>
            Podgląd: <Text style={styles.completedText}>Seria {activeSet.setNumber} (Zrobiona)</Text>
          </>
        ) : !isEligibleToFinish ? (
          <>
            Podgląd: <Text style={styles.highlightText}>Seria {activeSet.setNumber}</Text>
          </>
        ) : (
          <>
            Teraz robimy: <Text style={styles.highlightText}>Serię {activeSet.setNumber}</Text>
          </>
        )}
      </Text>
      <Text style={styles.instructionSubtitle}>
        {activeSet.isCompleted
          ? 'Ta seria została już oznaczona jako wykonana.'
          : !isEligibleToFinish
          ? `Zaplanowane powtórzenia i ciężar dla Serii ${activeSet.setNumber}:`
          : 'Wykonaj zadaną liczbę powtórzeń z podanym obciążeniem:'}
      </Text>

      {/* Duże kafelki wartości */}
      <View style={styles.targetGrid}>
        <TouchableOpacity
          style={styles.targetCard}
          activeOpacity={0.7}
          onPress={() => onEditSet(activeSet)}
        >
          <Text style={styles.targetLabel}>POWTÓRZENIA</Text>
          <View style={styles.targetValueRow}>
            <Text style={styles.targetValue}>{activeSet.reps}</Text>
            <Text style={styles.targetUnit}>powt.</Text>
          </View>
          <View style={styles.editHint}>
            <Ionicons name="create-outline" size={14} color="#94A3B8" />
            <Text style={styles.editHintText}>Zmień</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.targetCard}
          activeOpacity={0.7}
          onPress={() => onEditSet(activeSet)}
        >
          <Text style={styles.targetLabel}>CIĘŻAR</Text>
          <View style={styles.targetValueRow}>
            <Text style={styles.targetValue}>{activeSet.weight}</Text>
            <Text style={styles.targetUnit}>kg</Text>
          </View>
          <View style={styles.editHint}>
            <Ionicons name="create-outline" size={14} color="#94A3B8" />
            <Text style={styles.editHintText}>Zmień</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Przyciski akcji */}
      <CustomButton
        title={buttonTitle}
        disabled={buttonDisabled}
        onPress={() => onFinishSet(activeSet)}
        style={buttonCustomStyle}
        icon={buttonIcon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  guideCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(59, 130, 246, 0.4)',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  completedCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  completedTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  completedSubtitle: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
  },
  completedActions: {
    width: '100%',
    marginTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  setTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  setTagText: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  progressText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '500',
  },
  instructionTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  highlightText: {
    color: '#60A5FA',
  },
  completedText: {
    color: '#10B981',
  },
  instructionSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 16,
  },
  targetGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  targetCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  targetLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
  },
  targetValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  targetValue: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: 'bold',
  },
  targetUnit: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  editHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  editHintText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '500',
  },
  finishSetBtn: {
    backgroundColor: '#10B981',
    marginVertical: 0,
    height: 52,
    borderRadius: 14,
  },
  finishSetBtnDisabled: {
    backgroundColor: '#334155',
    borderColor: '#475569',
    opacity: 0.7,
    marginVertical: 0,
    height: 52,
    borderRadius: 14,
  },
  finishSetBtnCompleted: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderWidth: 1,
    marginVertical: 0,
    height: 52,
    borderRadius: 14,
  },
});
