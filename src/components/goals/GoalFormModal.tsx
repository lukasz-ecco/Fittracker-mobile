import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { TrainingGoal, GoalType } from '../../types/goal';

interface Props {
  visible: boolean;
  onClose: () => void;
  goalTypes: GoalType[];
  goals: TrainingGoal[]; // Needed to check which types are disabled
  editingGoal: TrainingGoal | null;
  onSave: (payload: { goalTypeId: number, fitnessLevel: number, notes: string | null }, editingId: number | null) => Promise<boolean>;
  isSubmitting: boolean;
}

export default function GoalFormModal({ visible, onClose, goalTypes, goals, editingGoal, onSave, isSubmitting }: Props) {
  const [selectedGoalTypeId, setSelectedGoalTypeId] = useState<number | null>(null);
  const [selectedFitnessLevel, setSelectedFitnessLevel] = useState<number>(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (visible) {
      if (editingGoal) {
        setSelectedGoalTypeId(editingGoal.goalType.id);
        setSelectedFitnessLevel(editingGoal.fitnessLevel);
        setNotes(editingGoal.notes || '');
      } else {
        setSelectedGoalTypeId(null);
        setSelectedFitnessLevel(1);
        setNotes('');
      }
    }
  }, [visible, editingGoal]);

  const handleSave = async () => {
    if (!selectedGoalTypeId) {
      Alert.alert('Błąd', 'Proszę wybrać typ celu.');
      return;
    }

    const payload = {
      goalTypeId: selectedGoalTypeId,
      fitnessLevel: selectedFitnessLevel,
      notes: notes.trim() !== '' ? notes : null,
    };

    const success = await onSave(payload, editingGoal?.id || null);
    if (success) {
      onClose();
    }
  };

  const isGoalTypeDisabled = (typeId: number) => {
    if (editingGoal && goals.find(g => g.id === editingGoal.id)?.goalType.id === typeId) {
      return false;
    }
    return goals.some(g => g.goalType.id === typeId);
  };

  const getFitnessLevelText = (level: number) => {
    switch (level) {
      case 1: return 'Początkujący';
      case 2: return 'Średniozaawansowany';
      case 3: return 'Zaawansowany';
      default: return 'Nieznany';
    }
  };

  const getFitnessLevelColor = (level: number) => {
    switch (level) {
      case 1: return '#10B981'; // Emerald
      case 2: return '#F59E0B'; // Amber
      case 3: return '#EF4444'; // Red
      default: return '#9CA3AF';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{editingGoal ? 'Edytuj cel' : 'Nowy cel treningowy'}</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#E5E7EB" />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">

            <Text style={styles.label}>Wybierz cel</Text>
            <View style={styles.typesContainer}>
              {goalTypes.map(type => {
                const disabled = isGoalTypeDisabled(type.id);
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.typePill,
                      selectedGoalTypeId === type.id && styles.typePillActive,
                      disabled && styles.typePillDisabled
                    ]}
                    onPress={() => !disabled && setSelectedGoalTypeId(type.id)}
                    activeOpacity={disabled ? 1 : 0.7}
                  >
                    <Text style={[
                      styles.typePillText,
                      selectedGoalTypeId === type.id && styles.typePillTextActive,
                      disabled && styles.typePillTextDisabled
                    ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Poziom zaawansowania</Text>
            <View style={styles.levelsContainer}>
              {[1, 2, 3].map(level => (
                <TouchableOpacity
                  key={level}
                  style={[styles.levelOption, selectedFitnessLevel === level && styles.levelOptionActive]}
                  onPress={() => setSelectedFitnessLevel(level)}
                >
                  <View style={[styles.levelOptionDot, { backgroundColor: getFitnessLevelColor(level) }]} />
                  <Text style={[styles.levelOptionText, selectedFitnessLevel === level && styles.levelOptionTextActive]}>
                    {getFitnessLevelText(level)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Notatki (opcjonalnie)</Text>
            <TextInput
              style={styles.textArea}
              value={notes}
              onChangeText={setNotes}
              placeholder="Dodaj krótką notatkę..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <CustomButton
              title={editingGoal ? "Zapisz zmiany" : "Utwórz cel"}
              onPress={handleSave}
              disabled={isSubmitting || !selectedGoalTypeId}
              isLoading={isSubmitting}
              style={styles.createButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  modalTitle: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    color: '#E5E7EB',
    fontSize: 16,
    marginBottom: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  typePill: {
    backgroundColor: '#374151',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  typePillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10B981',
  },
  typePillText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  typePillTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  typePillDisabled: {
    backgroundColor: '#1F2937',
    borderColor: '#374151',
    opacity: 0.6,
  },
  typePillTextDisabled: {
    color: '#4B5563',
  },
  levelsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  levelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  levelOptionActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3B82F6',
  },
  levelOptionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  levelOptionText: {
    color: '#D1D5DB',
    fontSize: 15,
    fontWeight: '500',
  },
  levelOptionTextActive: {
    color: '#60A5FA',
    fontWeight: 'bold',
  },
  textArea: {
    backgroundColor: '#374151',
    color: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#4B5563',
    minHeight: 120,
    marginBottom: 24,
  },
  createButton: {
    marginTop: 10,
  },
});
