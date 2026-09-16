import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';

interface Props {
  cycleDays: number;
  onChange: (days: number) => void;
  disabled?: boolean;
}

const PRESET_DAYS = [3, 4, 5, 7, 14];

export function CycleLengthSelector({ cycleDays, onChange, disabled }: Props) {
  const handleDecrement = () => {
    if (cycleDays > 1 && !disabled) {
      onChange(cycleDays - 1);
    }
  };

  const handleIncrement = () => {
    if (cycleDays < 30 && !disabled) {
      onChange(cycleDays + 1);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="repeat" size={18} color="#3B82F6" style={{ marginRight: 6 }} />
          <Text style={styles.title}>Długość cyklu planu</Text>
        </View>
        <Badge
          variant="info"
          size="sm"
          label={`${cycleDays} ${cycleDays === 1 ? 'dzień' : cycleDays < 5 ? 'dni' : 'dni'}`}
        />
      </View>

      <Text style={styles.subtitle}>
        Wybierz, ile dni trwa jeden pełny cykl (np. 7 dni w tygodniu lub własny mikrooton).
      </Text>

      {/* Szybki wybór */}
      <View style={styles.presetRow}>
        {PRESET_DAYS.map((days) => {
          const isSelected = cycleDays === days;
          return (
            <TouchableOpacity
              key={days}
              style={[styles.presetChip, isSelected && styles.selectedPresetChip]}
              onPress={() => !disabled && onChange(days)}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={[styles.presetChipText, isSelected && styles.selectedPresetText]}>
                {days} dni
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Ręczny stepper +/- */}
      <View style={styles.stepperRow}>
        <TouchableOpacity
          style={[styles.stepperBtn, (cycleDays <= 1 || disabled) && styles.disabledBtn]}
          onPress={handleDecrement}
          disabled={cycleDays <= 1 || disabled}
          activeOpacity={0.7}
        >
          <Ionicons name="remove" size={18} color="#F9FAFB" />
        </TouchableOpacity>

        <View style={styles.counterBox}>
          <Text style={styles.counterNumber}>{cycleDays}</Text>
          <Text style={styles.counterLabel}>
            {cycleDays === 1 ? 'dzień w cyklu' : 'dni w cyklu'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.stepperBtn, (cycleDays >= 30 || disabled) && styles.disabledBtn]}
          onPress={handleIncrement}
          disabled={cycleDays >= 30 || disabled}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={18} color="#F9FAFB" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(31, 41, 55, 0.7)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.6)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  subtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 14,
    lineHeight: 18,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#374151',
    borderWidth: 1,
    borderColor: 'rgba(75, 85, 99, 0.4)',
  },
  selectedPresetChip: {
    backgroundColor: '#2563EB',
    borderColor: '#3B82F6',
  },
  presetChipText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
  },
  selectedPresetText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    borderRadius: 12,
    padding: 10,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.35,
  },
  counterBox: {
    alignItems: 'center',
    marginHorizontal: 24,
    minWidth: 110,
  },
  counterNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#60A5FA',
  },
  counterLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
});
