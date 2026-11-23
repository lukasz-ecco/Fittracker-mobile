import React from 'react';
import { TouchableOpacity, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';
import { PlanExerciseProgression } from '../../types/progression';

interface Props {
  progression?: PlanExerciseProgression | null;
  onPress: () => void;
}

export default function ProgressionBadge({ progression, onPress }: Props) {
  if (!progression || !progression.isActive) {
    return (
      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.7}
        onPress={onPress}
      >
        <Ionicons name="trending-up-outline" size={13} color="#9CA3AF" />
        <Text style={styles.addText}>+ Progresja</Text>
      </TouchableOpacity>
    );
  }

  const isWeight = progression.progressionType === 'weight';
  const unit = isWeight ? 'kg' : 'powt.';
  const val = isWeight ? `+${progression.stepValue}kg` : `+${progression.stepValue}powt.`;
  const interval = `${progression.intervalWeeks} tyg.`;
  const label = `${val} / ${interval} (${progression.autoApply ? 'Auto' : 'Podpowiedź'})`;

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
      <Badge
        variant={progression.autoApply ? 'info' : 'warning'}
        size="sm"
        icon={
          <Ionicons
            name={progression.autoApply ? 'flash' : 'bulb-outline'}
            size={12}
            color={progression.autoApply ? '#60A5FA' : '#FBBF24'}
          />
        }
        label={label}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  addText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
  },
});
