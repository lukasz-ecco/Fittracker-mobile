import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { BodyPart, Measurement } from '../../types/measurement';

interface Props {
  visible: boolean;
  onClose: () => void;
  bodyParts: BodyPart[];
  editingMeasurement: Measurement | null;
  onSave: (payload: { bodyPartId: number, size: number, date: string }, editingId: number | null) => Promise<boolean>;
  isSubmitting: boolean;
}

export default function MeasurementFormModal({ visible, onClose, bodyParts, editingMeasurement, onSave, isSubmitting }: Props) {
  const [selectedBodyPartId, setSelectedBodyPartId] = useState<number | null>(null);
  const [sizeValue, setSizeValue] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>('');

  const sortedBodyParts = useMemo(() => {
    return [...bodyParts]
      .filter(bp => bp.isMeasurable !== false && !bp.name.toLowerCase().includes('cardio') && !bp.name.toLowerCase().includes('plecy'))
      .sort((a, b) => {
        const orderA = typeof a.sortOrder === 'number' && a.sortOrder < 900 ? a.sortOrder : 100;
        const orderB = typeof b.sortOrder === 'number' && b.sortOrder < 900 ? b.sortOrder : 100;
        return orderA - orderB;
      });
  }, [bodyParts]);

  const dateOptions = useMemo(() => {
    const options = [];
    for (let i = 0; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      let label = '';
      if (i === 0) label = 'Dzisiaj';
      else if (i === 1) label = 'Wczoraj';
      else if (i === 2) label = 'Przedwczoraj';
      else label = `${i} dni temu`;
      
      const dateStr = d.toISOString().split('T')[0];
      options.push({ label, dateStr });
    }
    return options;
  }, []);

  useEffect(() => {
    if (visible) {
      if (editingMeasurement) {
        setSelectedBodyPartId(editingMeasurement.bodyPart.id);
        const sizeStr = (editingMeasurement.size ?? (editingMeasurement as any).Size ?? '').toString();
        setSizeValue(sizeStr);
        const dateOnly = editingMeasurement.date.split('T')[0];
        const isValidOption = dateOptions.some(opt => opt.dateStr === dateOnly);
        setSelectedDate(isValidOption ? dateOnly : dateOptions[0].dateStr);
      } else {
        setSelectedBodyPartId(null);
        setSizeValue('');
        setSelectedDate(dateOptions[0].dateStr);
      }
    }
  }, [visible, editingMeasurement, dateOptions]);

  const handleSave = async () => {
    if (!selectedBodyPartId) {
      Alert.alert('Błąd', 'Wybierz partię ciała.');
      return;
    }
    if (!sizeValue.trim()) {
      Alert.alert('Błąd', 'Podaj obwód/rozmiar.');
      return;
    }
    
    const sizeFloat = parseFloat(sizeValue.replace(',', '.'));
    if (isNaN(sizeFloat)) {
      Alert.alert('Błąd', 'Podano nieprawidłową wartość.');
      return;
    }

    const payload = {
      bodyPartId: selectedBodyPartId,
      size: sizeFloat,
      date: selectedDate
    };

    const success = await onSave(payload, editingMeasurement?.id || null);
    if (success) {
      onClose();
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
          <Text style={styles.modalTitle}>{editingMeasurement ? 'Edytuj pomiar' : 'Nowy pomiar'}</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#E5E7EB" />
          </TouchableOpacity>
        </View>
        
        <KeyboardAvoidingView 
          style={{flex: 1}} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            
            <Text style={styles.label}>Partia ciała</Text>
            <View style={styles.pillsContainer}>
              {sortedBodyParts.map(bp => (
                <TouchableOpacity 
                  key={bp.id} 
                  style={[
                    styles.pill, 
                    selectedBodyPartId === bp.id && styles.pillActive
                  ]}
                  onPress={() => setSelectedBodyPartId(bp.id)}
                >
                  <Text style={[
                    styles.pillText, 
                    selectedBodyPartId === bp.id && styles.pillTextActive
                  ]}>
                    {bp.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Obwód (cm)</Text>
            <TextInput
              style={styles.input}
              placeholder="np. 80.5"
              placeholderTextColor="#6B7280"
              keyboardType="numeric"
              value={sizeValue}
              onChangeText={setSizeValue}
            />

            <Text style={styles.label}>Data wykonania</Text>
            <View style={styles.pillsContainer}>
              {dateOptions.map(opt => (
                <TouchableOpacity 
                  key={opt.dateStr} 
                  style={[
                    styles.pill, 
                    selectedDate === opt.dateStr && styles.pillActive
                  ]}
                  onPress={() => setSelectedDate(opt.dateStr)}
                >
                  <Text style={[
                    styles.pillText, 
                    selectedDate === opt.dateStr && styles.pillTextActive
                  ]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <CustomButton
              title={editingMeasurement ? "Zapisz zmiany" : "Dodaj pomiar"}
              onPress={handleSave}
              disabled={isSubmitting || !selectedBodyPartId || !sizeValue}
              isLoading={isSubmitting}
              style={styles.saveButton}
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  modalScroll: {
    padding: 20,
  },
  label: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  pill: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(55, 65, 81, 0.4)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  pillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: '#10B981',
  },
  pillText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  pillTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#374151',
    color: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
  },
  saveButton: {
    marginTop: 12,
    marginBottom: 32,
  },
});
