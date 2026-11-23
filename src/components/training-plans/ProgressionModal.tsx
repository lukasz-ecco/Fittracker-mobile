import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { CustomInput } from '../ui/CustomInput';
import { PlanExerciseProgression, ProgressionType, SaveProgressionDto } from '../../types/progression';

interface Props {
  visible: boolean;
  exerciseName: string;
  progression?: PlanExerciseProgression | null;
  onClose: () => void;
  onSave: (dto: SaveProgressionDto) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export default function ProgressionModal({
  visible,
  exerciseName,
  progression,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const [type, setType] = useState<ProgressionType>('weight');
  const [stepValue, setStepValue] = useState<string>('2.5');
  const [intervalWeeks, setIntervalWeeks] = useState<number>(2);
  const [autoApply, setAutoApply] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (progression) {
      setType(progression.progressionType);
      setStepValue(String(progression.stepValue));
      setIntervalWeeks(progression.intervalWeeks);
      setAutoApply(progression.autoApply);
    } else {
      setType('weight');
      setStepValue('2.5');
      setIntervalWeeks(2);
      setAutoApply(false);
    }
  }, [progression, visible]);

  const handleSave = async () => {
    const parsedStep = parseFloat(stepValue.replace(',', '.'));
    if (isNaN(parsedStep) || parsedStep <= 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        progressionType: type,
        stepValue: parsedStep,
        intervalWeeks,
        autoApply,
        isActive: true,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsSubmitting(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.content}>
              {/* Nagłówek */}
              <View style={styles.header}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>Zarządzanie Progresją</Text>
                  <Text style={styles.exerciseName} numberOfLines={1}>
                    {exerciseName}
                  </Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color="#9CA3AF" />
                </TouchableOpacity>
              </View>

              {/* Wybór typu progresji */}
              <Text style={styles.sectionLabel}>Typ progresji</Text>
              <View style={styles.typeRow}>
                <TouchableOpacity
                  style={[styles.typeBtn, type === 'weight' && styles.typeBtnActive]}
                  onPress={() => {
                    setType('weight');
                    if (stepValue === '1') setStepValue('2.5');
                  }}
                >
                  <Ionicons
                    name="barbell-outline"
                    size={16}
                    color={type === 'weight' ? '#3B82F6' : '#9CA3AF'}
                  />
                  <Text style={[styles.typeText, type === 'weight' && styles.typeTextActive]}>
                    Ciężar (kg)
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.typeBtn, type === 'reps' && styles.typeBtnActive]}
                  onPress={() => {
                    setType('reps');
                    if (stepValue === '2.5') setStepValue('1');
                  }}
                >
                  <Ionicons
                    name="repeat-outline"
                    size={16}
                    color={type === 'reps' ? '#3B82F6' : '#9CA3AF'}
                  />
                  <Text style={[styles.typeText, type === 'reps' && styles.typeTextActive]}>
                    Powtórzenia
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Wartość skoku */}
              <CustomInput
                label={type === 'weight' ? 'Skok ciężaru (kg)' : 'Skok powtórzeń (na serię)'}
                value={stepValue}
                onChangeText={setStepValue}
                keyboardType="decimal-pad"
                placeholder={type === 'weight' ? 'np. 2.5' : 'np. 1'}
              />

              {/* Szybkie przyciski wyboru skoku */}
              <View style={styles.chipsRow}>
                {(type === 'weight' ? ['1.25', '2.5', '5.0'] : ['1', '2', '3']).map((val) => (
                  <TouchableOpacity
                    key={val}
                    style={[styles.chip, stepValue === val && styles.chipActive]}
                    onPress={() => setStepValue(val)}
                  >
                    <Text style={[styles.chipText, stepValue === val && styles.chipTextActive]}>
                      +{val} {type === 'weight' ? 'kg' : 'powt.'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Interwał czasowy */}
              <Text style={styles.sectionLabel}>Częstotliwość progresu</Text>
              <View style={styles.weeksRow}>
                {[1, 2, 3, 4].map((w) => (
                  <TouchableOpacity
                    key={w}
                    style={[styles.weekBtn, intervalWeeks === w && styles.weekBtnActive]}
                    onPress={() => setIntervalWeeks(w)}
                  >
                    <Text style={[styles.weekText, intervalWeeks === w && styles.weekTextActive]}>
                      {w === 1 ? 'Co tydzień' : `Co ${w} tyg.`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Opcja Auto-apply */}
              <View style={styles.switchRow}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={styles.switchTitle}>Automatycznie zwiększaj ciężar</Text>
                  <Text style={styles.switchSubtitle}>
                    {autoApply
                      ? 'System sam podniesie ciężar przy starcie sesji treningowej.'
                      : 'System tylko podpowie sugestię, a Ty zatwierdzisz ją w treningu.'}
                  </Text>
                </View>
                <Switch
                  value={autoApply}
                  onValueChange={setAutoApply}
                  trackColor={{ false: '#374151', true: '#2563EB' }}
                  thumbColor={autoApply ? '#93C5FD' : '#9CA3AF'}
                />
              </View>

              {/* Przyciski akcji */}
              <View style={styles.actionsRow}>
                {progression && onDelete ? (
                  <CustomButton
                    variant="danger"
                    size="md"
                    title="Usuń"
                    disabled={isSubmitting}
                    onPress={handleDelete}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                ) : null}
                <CustomButton
                  variant="primary"
                  size="md"
                  title="Zapisz progresję"
                  isLoading={isSubmitting}
                  onPress={handleSave}
                  style={{ flex: 2 }}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  content: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  exerciseName: {
    color: '#60A5FA',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  sectionLabel: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  typeBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: '#3B82F6',
  },
  typeText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  typeTextActive: {
    color: '#60A5FA',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: -8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  chipActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
  },
  chipText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#93C5FD',
    fontWeight: '600',
  },
  weeksRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  weekBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  weekBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  weekText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
  },
  weekTextActive: {
    color: '#34D399',
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 10,
    marginBottom: 18,
  },
  switchTitle: {
    color: '#F9FAFB',
    fontSize: 13,
    fontWeight: '600',
  },
  switchSubtitle: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
    lineHeight: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
