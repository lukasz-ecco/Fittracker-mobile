import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CustomButton } from '../ui/CustomButton';
import { WeightLogEntry } from '../../types/dashboard';
import apiClient from '../../api/client';

interface AddWeightModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (weight: number, date?: string, notes?: string, editId?: number | null) => Promise<boolean>;
  initialWeight?: number | null;
  history?: WeightLogEntry[];
}

const formatLocalDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const AddWeightModal: React.FC<AddWeightModalProps> = ({
  visible,
  onClose,
  onSave,
  initialWeight,
  history = [],
}) => {
  const todayStr = useMemo(() => formatLocalDate(new Date()), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [weightStr, setWeightStr] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isCheckingDate, setIsCheckingDate] = useState<boolean>(false);
  const [existingEntry, setExistingEntry] = useState<WeightLogEntry | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Opcje daty: Dzisiaj, Wczoraj, Przedwczoraj, 3 dni temu
  const dateOptions = useMemo(() => {
    const opts = [];
    for (let i = 0; i <= 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      let label = '';
      if (i === 0) label = 'Dzisiaj';
      else if (i === 1) label = 'Wczoraj';
      else if (i === 2) label = 'Przedwczoraj';
      else label = `${i} dni temu`;

      const dateStr = formatLocalDate(d);
      opts.push({ label, dateStr });
    }
    return opts;
  }, []);

  // Funkcja sprawdzająca czy dla danej daty istnieje już pomiar (lokalnie + z API)
  const checkDateForExistingEntry = useCallback(async (dateStr: string) => {
    setError(null);

    // 1. Sprawdzenie w lokalnej historii z props
    const localMatch = history.find((item) => {
      const itemDate = typeof item.date === 'string' ? item.date.slice(0, 10) : '';
      return itemDate === dateStr;
    });

    if (localMatch) {
      setExistingEntry(localMatch);
      setWeightStr(String(localMatch.weight));
      setNotes(localMatch.notes || '');
      return;
    }

    // 2. Fallback: zapytaj bezpośrednio backend API
    setIsCheckingDate(true);
    try {
      const res = await apiClient.get<{ exists: boolean; date: string; entry: WeightLogEntry | null }>(
        `/weight-logs/check?date=${dateStr}`
      );

      if (res.data && res.data.exists && res.data.entry) {
        setExistingEntry(res.data.entry);
        setWeightStr(String(res.data.entry.weight));
        setNotes(res.data.entry.notes || '');
      } else {
        setExistingEntry(null);
        setWeightStr(initialWeight ? String(initialWeight) : '');
        setNotes('');
      }
    } catch (e) {
      setExistingEntry(null);
      setWeightStr(initialWeight ? String(initialWeight) : '');
      setNotes('');
    } finally {
      setIsCheckingDate(false);
    }
  }, [history, initialWeight]);

  // Inicjalizacja przy otwarciu modalu
  useEffect(() => {
    if (visible) {
      const today = formatLocalDate(new Date());
      setSelectedDate(today);
      checkDateForExistingEntry(today);
      setError(null);
    }
  }, [visible, checkDateForExistingEntry]);

  // Gdy użytkownik przełącza wybraną datę
  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    checkDateForExistingEntry(dateStr);
  };

  // Szybka zmiana wagi (inkrementacja / dekrementacja)
  const adjustWeight = (delta: number) => {
    const current = parseFloat(weightStr.replace(',', '.')) || (initialWeight ?? 70);
    const nextVal = Math.max(20, Math.min(300, Math.round((current + delta) * 10) / 10));
    setWeightStr(String(nextVal));
    setError(null);
  };

  const handleSave = async () => {
    const val = parseFloat(weightStr.replace(',', '.'));
    if (isNaN(val) || val <= 20 || val >= 300) {
      setError('Wprowadź prawidłową wagę (20 - 300 kg).');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const editId = existingEntry ? existingEntry.id : null;
      const success = await onSave(val, selectedDate, notes.trim() || undefined, editId);
      if (success) {
        onClose();
        setNotes('');
      } else {
        setError('Wystąpił błąd podczas zapisywania wagi.');
      }
    } catch (e) {
      setError('Błąd połączenia z serwerem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEditing = Boolean(existingEntry);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlayWrap}
      >
        <BlurView intensity={45} tint="dark" style={styles.overlay}>
          <View style={styles.modalBox}>
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.headerIconCircle, isEditing && styles.headerIconCircleEdit]}>
                <Ionicons
                  name={isEditing ? 'create-outline' : 'scale-outline'}
                  size={24}
                  color={isEditing ? '#F59E0B' : '#10B981'}
                />
              </View>

              <View style={styles.headerTitleWrap}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>
                    {isEditing ? 'Edycja pomiaru wagi' : 'Nowy pomiar wagi'}
                  </Text>
                  {isEditing && (
                    <View style={styles.editBadge}>
                      <Text style={styles.editBadgeText}>Korekta</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.subTitle}>
                  {isEditing
                    ? 'Modyfikujesz istniejący wpis z tego dnia'
                    : 'Śledź regularne zmiany masy ciała'}
                </Text>
              </View>

              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <Ionicons name="close" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* Wybór daty */}
            <View style={styles.sectionHeader}>
              <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
              <Text style={styles.sectionLabel}>DATA POMIARU</Text>
            </View>

            <View style={styles.pillsContainer}>
              {dateOptions.map((opt) => {
                const isActive = selectedDate === opt.dateStr;
                return (
                  <TouchableOpacity
                    key={opt.dateStr}
                    style={[styles.datePill, isActive && styles.datePillActive]}
                    onPress={() => handleSelectDate(opt.dateStr)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.datePillText, isActive && styles.datePillTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Informacja o istniejącym pomiarze */}
            {isCheckingDate ? (
              <View style={styles.checkingDateBox}>
                <ActivityIndicator size="small" color="#10B981" />
                <Text style={styles.checkingDateText}>Sprawdzanie bazy dla tej daty...</Text>
              </View>
            ) : isEditing ? (
              <View style={styles.existingNoticeBox}>
                <View style={styles.noticeIconWrap}>
                  <Ionicons name="sync-outline" size={20} color="#F59E0B" />
                </View>
                <View style={styles.existingNoticeTextWrap}>
                  <View style={styles.noticeHeaderRow}>
                    <Text style={styles.existingNoticeTitle}>W tym dniu pomiar już istnieje</Text>
                    <View style={styles.existingWeightPill}>
                      <Text style={styles.existingWeightPillText}>{existingEntry?.weight} kg</Text>
                    </View>
                  </View>
                  <Text style={styles.existingNoticeSub}>
                    Wpisanie nowej wagi zaktualizuje ten wpis zamiast tworzyć kolejny punkt na wykresie.
                  </Text>
                </View>
              </View>
            ) : null}

            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Główna sekcja wprowadzania wagi (Hero Weight Input) */}
            <View style={styles.heroWeightCard}>
              <Text style={styles.heroLabel}>MASA CIAŁA</Text>

              <View style={styles.stepperRow}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustWeight(-0.5)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="remove" size={22} color="#D1D5DB" />
                </TouchableOpacity>

                <View style={styles.weightValueDisplay}>
                  <TextInput
                    style={styles.heroWeightInput}
                    keyboardType="decimal-pad"
                    placeholder="00.0"
                    placeholderTextColor="#4B5563"
                    value={weightStr}
                    onChangeText={(txt) => {
                      setWeightStr(txt);
                      setError(null);
                    }}
                    selectTextOnFocus
                  />
                  <Text style={styles.heroUnit}>kg</Text>
                </View>

                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustWeight(0.5)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add" size={22} color="#D1D5DB" />
                </TouchableOpacity>
              </View>

              {/* Szybkie przyciski korekty +/- */}
              <View style={styles.quickDeltasRow}>
                <TouchableOpacity
                  style={styles.quickDeltaBtn}
                  onPress={() => adjustWeight(-1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickDeltaText}>-1.0</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickDeltaBtn}
                  onPress={() => adjustWeight(-0.1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickDeltaText}>-0.1</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickDeltaBtn}
                  onPress={() => adjustWeight(0.1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickDeltaText}>+0.1</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickDeltaBtn}
                  onPress={() => adjustWeight(1)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickDeltaText}>+1.0</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Notatka */}
            <View style={styles.sectionHeaderNotes}>
              <Ionicons name="document-text-outline" size={14} color="#9CA3AF" />
              <Text style={styles.sectionLabel}>NOTATKA (OPCJONALNIE)</Text>
            </View>

            <View style={styles.notesWrap}>
              <TextInput
                style={styles.notesInput}
                placeholder="np. Na czczo, po treningu..."
                placeholderTextColor="#6B7280"
                value={notes}
                onChangeText={setNotes}
                maxLength={100}
              />
            </View>

            {/* Przyciski akcji */}
            <View style={styles.buttonRow}>
              <CustomButton
                title="Anuluj"
                variant="secondary"
                size="md"
                style={styles.flexBtnCancel}
                onPress={onClose}
              />
              <CustomButton
                title={isEditing ? 'Zaktualizuj pomiar' : 'Zapisz pomiar'}
                variant={isEditing ? 'primary' : 'primary'}
                icon={
                  <Ionicons
                    name={isEditing ? 'checkmark-circle-outline' : 'add-circle-outline'}
                    size={18}
                    color="#FFFFFF"
                  />
                }
                size="md"
                style={styles.flexBtnSave}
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#1E2430',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  headerIconCircleEdit: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  headerTitleWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.2,
  },
  subTitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  editBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  editBadgeText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sectionHeaderNotes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    marginTop: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.8,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  datePill: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  datePillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: '#10B981',
  },
  datePillText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  datePillTextActive: {
    color: '#34D399',
    fontWeight: '700',
  },
  checkingDateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
    gap: 8,
  },
  checkingDateText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  existingNoticeBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    alignItems: 'flex-start',
    gap: 10,
  },
  noticeIconWrap: {
    marginTop: 1,
  },
  existingNoticeTextWrap: {
    flex: 1,
  },
  noticeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  existingNoticeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FBBF24',
  },
  existingWeightPill: {
    backgroundColor: 'rgba(245, 158, 11, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  existingWeightPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FDE68A',
  },
  existingNoticeSub: {
    fontSize: 11,
    color: '#D1D5DB',
    lineHeight: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    padding: 10,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  heroWeightCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1,
    marginBottom: 6,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 16,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  weightValueDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    minWidth: 140,
  },
  heroWeightInput: {
    fontSize: 38,
    fontWeight: '800',
    color: '#F9FAFB',
    textAlign: 'center',
    padding: 0,
    letterSpacing: -0.5,
  },
  heroUnit: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    marginLeft: 6,
  },
  quickDeltasRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  quickDeltaBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  quickDeltaText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  notesWrap: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  notesInput: {
    height: 42,
    color: '#F9FAFB',
    fontSize: 13,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  flexBtnCancel: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  flexBtnSave: {
    flex: 1.6,
  },
});
