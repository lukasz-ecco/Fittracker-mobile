import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { WorkoutExerciseSet } from '../../types/workout';

interface EditSetModalProps {
  visible: boolean;
  set: WorkoutExerciseSet | null;
  exerciseName?: string;
  canMarkComplete?: boolean;
  onClose: () => void;
  onSave: (setId: number, reps: number, weight: number, markComplete?: boolean) => void;
}

export function EditSetModal({
  visible,
  set,
  exerciseName,
  canMarkComplete = true,
  onClose,
  onSave,
}: EditSetModalProps) {
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(0);

  useEffect(() => {
    if (set) {
      setReps(set.reps ?? 10);
      setWeight(set.weight ?? 0);
    }
  }, [set]);

  if (!set) return null;

  const handleAdjustReps = (delta: number) => {
    setReps((prev) => Math.max(1, prev + delta));
  };

  const handleAdjustWeight = (delta: number) => {
    setWeight((prev) => Math.max(0, Math.round((prev + delta) * 10) / 10));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalBackdrop}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.modalContainer}
            >
              {/* Nagłówek */}
              <View style={styles.header}>
                <View>
                  <Text style={styles.title}>Edytuj Serię {set.setNumber}</Text>
                  {exerciseName && (
                    <Text style={styles.subtitle} numberOfLines={1}>
                      {exerciseName}
                    </Text>
                  )}
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {/* Sekcja Powtórzeń */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Liczba powtórzeń</Text>
                <View style={styles.controlRow}>
                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => handleAdjustReps(-1)}
                  >
                    <Ionicons name="remove" size={20} color="#F8FAFC" />
                  </TouchableOpacity>

                  <TextInput
                    style={styles.numberInput}
                    value={reps.toString()}
                    onChangeText={(val) => setReps(parseInt(val, 10) || 0)}
                    keyboardType="number-pad"
                    selectTextOnFocus
                  />

                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => handleAdjustReps(1)}
                  >
                    <Ionicons name="add" size={20} color="#F8FAFC" />
                  </TouchableOpacity>
                </View>
                <View style={styles.quickChipsRow}>
                  {[-5, -1, 1, 5].map((delta) => (
                    <TouchableOpacity
                      key={delta}
                      style={styles.chip}
                      onPress={() => handleAdjustReps(delta)}
                    >
                      <Text style={styles.chipText}>
                        {delta > 0 ? `+${delta}` : delta}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Sekcja Ciężaru */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Ciężar (kg)</Text>
                <View style={styles.controlRow}>
                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => handleAdjustWeight(-2.5)}
                  >
                    <Ionicons name="remove" size={20} color="#F8FAFC" />
                  </TouchableOpacity>

                  <TextInput
                    style={styles.numberInput}
                    value={weight.toString()}
                    onChangeText={(val) => setWeight(parseFloat(val) || 0)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                  />

                  <TouchableOpacity
                    style={styles.adjustBtn}
                    onPress={() => handleAdjustWeight(2.5)}
                  >
                    <Ionicons name="add" size={20} color="#F8FAFC" />
                  </TouchableOpacity>
                </View>
                <View style={styles.quickChipsRow}>
                  {[-5, -2.5, 2.5, 5].map((delta) => (
                    <TouchableOpacity
                      key={delta}
                      style={styles.chip}
                      onPress={() => handleAdjustWeight(delta)}
                    >
                      <Text style={styles.chipText}>
                        {delta > 0 ? `+${delta}kg` : `${delta}kg`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Przyciski Akcji */}
              <View style={styles.actionsContainer}>
                {canMarkComplete ? (
                  <>
                    <CustomButton
                      title="Zapisz i zakończ serię"
                      onPress={() => onSave(set.id, reps, weight, true)}
                      style={styles.primarySaveBtn}
                      icon={<Ionicons name="checkmark-circle" size={20} color="#FFF" />}
                    />
                    <CustomButton
                      title="Zapisz zmiany"
                      variant="secondary"
                      onPress={() => onSave(set.id, reps, weight, false)}
                      style={styles.secondarySaveBtn}
                    />
                  </>
                ) : (
                  <CustomButton
                    title="Zapisz zmiany"
                    onPress={() => onSave(set.id, reps, weight, false)}
                    style={styles.primarySaveBtn}
                    icon={<Ionicons name="save-outline" size={20} color="#FFF" />}
                  />
                )}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 2,
    maxWidth: 240,
  },
  closeButton: {
    padding: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adjustBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberInput: {
    flex: 1,
    marginHorizontal: 12,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    height: 48,
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  quickChipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  chip: {
    backgroundColor: 'rgba(51, 65, 85, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  chipText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  actionsContainer: {
    marginTop: 8,
  },
  primarySaveBtn: {
    backgroundColor: '#10B981',
    marginVertical: 4,
  },
  secondarySaveBtn: {
    marginVertical: 4,
  },
});
