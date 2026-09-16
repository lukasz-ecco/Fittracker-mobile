import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CustomButton } from '../ui/CustomButton';

interface AddWeightModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (weight: number, date?: string, notes?: string) => Promise<boolean>;
  initialWeight?: number | null;
}

export const AddWeightModal: React.FC<AddWeightModalProps> = ({
  visible,
  onClose,
  onSave,
  initialWeight,
}) => {
  const [weightStr, setWeightStr] = useState(initialWeight ? String(initialWeight) : '');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const val = parseFloat(weightStr.replace(',', '.'));
    if (isNaN(val) || val <= 20 || val >= 300) {
      setError('Wprowadź prawidłową wagę (20 - 300 kg).');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const success = await onSave(val, today, notes.trim() || undefined);
      if (success) {
        onClose();
        setNotes('');
      } else {
        setError('Wystąpił błąd podczas zapisywania wagi.');
      }
    } catch (e) {
      setError('Błąd połączenia.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlayWrap}
      >
        <BlurView intensity={30} tint="dark" style={styles.overlay}>
          <View style={styles.modalBox}>
            <View style={styles.header}>
              <View style={styles.headerIconCircle}>
                <Ionicons name="scale-outline" size={22} color="#10B981" />
              </View>
              <Text style={styles.title}>Nowy pomiar wagi</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Text style={styles.inputLabel}>Twoja waga (kg)</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.weightInput}
                keyboardType="numeric"
                placeholder="np. 78.5"
                placeholderTextColor="#6B7280"
                value={weightStr}
                onChangeText={(txt) => {
                  setWeightStr(txt);
                  setError(null);
                }}
                autoFocus
              />
              <Text style={styles.unitText}>kg</Text>
            </View>

            <Text style={styles.inputLabel}>Notatka (opcjonalnie)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="np. Na czczo, po treningu..."
              placeholderTextColor="#6B7280"
              value={notes}
              onChangeText={setNotes}
              maxLength={100}
            />

            <View style={styles.buttonRow}>
              <CustomButton
                title="Anuluj"
                variant="secondary"
                size="md"
                style={styles.flexBtn}
                onPress={onClose}
              />
              <CustomButton
                title="Zapisz wagę"
                variant="primary"
                size="md"
                style={styles.flexBtn}
                isLoading={isSubmitting}
                onPress={handleSave}
              />
            </View>
          </View>
        </BlurView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  closeBtn: {
    padding: 6,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    gap: 6,
  },
  errorText: {
    color: '#F87171',
    fontSize: 13,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D1D5DB',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  weightInput: {
    flex: 1,
    height: 48,
    fontSize: 20,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  notesInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 14,
    height: 44,
    color: '#F9FAFB',
    fontSize: 14,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  flexBtn: {
    flex: 1,
  },
});
