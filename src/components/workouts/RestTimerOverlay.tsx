import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomButton } from '../ui/CustomButton';
import { WorkoutExerciseSet } from '../../types/workout';

interface RestTimerOverlayProps {
  restTime: number;
  nextSet?: WorkoutExerciseSet | null;
  onClose: () => void;
  onAdd30s: () => void;
  onSub30s: () => void;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function RestTimerOverlay({
  restTime,
  nextSet,
  onClose,
  onAdd30s,
  onSub30s,
}: RestTimerOverlayProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom + 92, 100);

  return (
    <View style={[styles.restTimerOverlay, { bottom: bottomOffset }]}>
      <Text style={styles.restTimerTitle}>PRZERWA I REGENERACJA</Text>
      <Text style={styles.restTimerCountdown}>{formatTime(restTime)}</Text>

      {nextSet && (
        <View style={styles.nextSetContainer}>
          <Text style={styles.nextSetLabel}>Następna:</Text>
          <Text style={styles.nextSetValue}>
            Seria {nextSet.setNumber} — {nextSet.reps} powt. × {nextSet.weight} kg
          </Text>
        </View>
      )}

      <View style={styles.restTimerControls}>
        <CustomButton
          title="-30s"
          variant="secondary"
          onPress={onSub30s}
          style={{ flex: 1, marginHorizontal: 4 }}
        />
        <CustomButton
          title="Pomiń"
          onPress={onClose}
          style={{ flex: 1.2, marginHorizontal: 4, backgroundColor: '#3B82F6' }}
        />
        <CustomButton
          title="+30s"
          variant="secondary"
          onPress={onAdd30s}
          style={{ flex: 1, marginHorizontal: 4 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  restTimerOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(59, 130, 246, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 30,
  },
  restTimerTitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  restTimerCountdown: {
    color: '#10B981',
    fontSize: 42,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
    marginBottom: 6,
  },
  nextSetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  nextSetLabel: {
    color: '#94A3B8',
    fontSize: 12,
    marginRight: 6,
  },
  nextSetValue: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: 'bold',
  },
  restTimerControls: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
});
