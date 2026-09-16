import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import {
  PlanDayInput,
  ActivityType,
  ACTIVITY_LABELS,
  ACTIVITY_ICONS,
} from '../../types/trainingPlan';
import { useWorkoutTemplates } from '../../hooks/useWorkoutTemplates';
import WorkoutHistoryPickerModal from '../templates/WorkoutHistoryPickerModal';
import { Workout } from '../../types/workout';

interface Props {
  visible: boolean;
  dayNumber: number;
  initialMode?: 'WORKOUT' | 'ACTIVITY' | 'FULL_REST';
  onClose: () => void;
  onSave: (dayData: PlanDayInput) => void;
  onCreateNewTemplate?: () => void;
}

const RECOVERY_ACTIVITIES: { type: ActivityType; label: string; icon: any }[] = [
  { type: 'WALK', label: 'Spacer', icon: 'walk' },
  { type: 'CYCLING', label: 'Rower', icon: 'bicycle' },
  { type: 'RUNNING', label: 'Bieganie', icon: 'fitness' },
  { type: 'SWIMMING', label: 'Pływanie', icon: 'water' },
  { type: 'YOGA', label: 'Joga', icon: 'body' },
  { type: 'STRETCHING', label: 'Rozciąganie', icon: 'expand' },
  { type: 'OTHER', label: 'Inna', icon: 'heart-half' },
];

export default function AddDayModal({
  visible,
  dayNumber,
  initialMode = 'WORKOUT',
  onClose,
  onSave,
  onCreateNewTemplate,
}: Props) {
  const { templates, isLoading: isLoadingTemplates, fetchTemplates, createFromWorkout } =
    useWorkoutTemplates(false);

  const [mode, setMode] = useState<'WORKOUT' | 'ACTIVITY' | 'FULL_REST'>(initialMode);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<ActivityType>('WALK');
  const [duration, setDuration] = useState('45');
  const [distance, setDistance] = useState('');
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setSelectedTemplateId(null);
      setNotes('');
      setDistance('');

      if (initialMode === 'WORKOUT') {
        setName(`Dzień ${dayNumber} - Trening`);
      } else if (initialMode === 'ACTIVITY') {
        setSelectedActivity('WALK');
        setName(`Dzień ${dayNumber} - Spacer`);
        setDuration('45');
      } else {
        setName(`Dzień ${dayNumber} - Odpoczynek`);
      }

      fetchTemplates();
    }
  }, [visible, dayNumber, initialMode, fetchTemplates]);

  const handleModeChange = (newMode: 'WORKOUT' | 'ACTIVITY' | 'FULL_REST') => {
    setMode(newMode);
    if (newMode === 'WORKOUT') {
      setName(`Dzień ${dayNumber} - Trening`);
    } else if (newMode === 'ACTIVITY') {
      setName(`Dzień ${dayNumber} - ${ACTIVITY_LABELS[selectedActivity]}`);
    } else {
      setName(`Dzień ${dayNumber} - Odpoczynek`);
    }
  };

  const handleActivitySelect = (act: ActivityType) => {
    setSelectedActivity(act);
    setName(`Dzień ${dayNumber} - ${ACTIVITY_LABELS[act]}`);
  };

  const handleSelectFromHistory = async (workout: Workout) => {
    const created = await createFromWorkout(workout.id);
    if (created) {
      setSelectedTemplateId(created.id);
      setName(created.name);
      if (created.description) {
        setNotes(created.description);
      }
      fetchTemplates();
    }
  };

  const handleSave = () => {
    const isRest = mode !== 'WORKOUT';
    const activityType: ActivityType =
      mode === 'WORKOUT' ? 'WORKOUT' : mode === 'FULL_REST' ? 'FULL_REST' : selectedActivity;

    onSave({
      name:
        name.trim() ||
        (mode === 'FULL_REST'
          ? `Dzień ${dayNumber} - Odpoczynek`
          : mode === 'ACTIVITY'
          ? `Dzień ${dayNumber} - ${ACTIVITY_LABELS[selectedActivity]}`
          : `Dzień ${dayNumber} - Trening`),
      dayNumber,
      isRestDay: isRest,
      activityType,
      plannedDurationMinutes:
        mode === 'ACTIVITY' && duration.trim() ? parseInt(duration.trim(), 10) : undefined,
      plannedDistanceKm:
        mode === 'ACTIVITY' && distance.trim() ? parseFloat(distance.trim().replace(',', '.')) : undefined,
      notes: notes.trim() || undefined,
      templateId: mode === 'WORKOUT' && selectedTemplateId ? selectedTemplateId : undefined,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Dzień {dayNumber} w cyklu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* 3-kierunkowy wybór trybu */}
            <View style={styles.modeSelector}>
              <TouchableOpacity
                style={[styles.modeTab, mode === 'WORKOUT' && styles.selectedModeTab]}
                onPress={() => handleModeChange('WORKOUT')}
              >
                <Ionicons
                  name="barbell"
                  size={15}
                  color={mode === 'WORKOUT' ? '#FFFFFF' : '#9CA3AF'}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.modeTabText, mode === 'WORKOUT' && styles.selectedModeText]}>
                  Trening
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modeTab, mode === 'ACTIVITY' && styles.selectedModeTab]}
                onPress={() => handleModeChange('ACTIVITY')}
              >
                <Ionicons
                  name="walk"
                  size={15}
                  color={mode === 'ACTIVITY' ? '#FFFFFF' : '#9CA3AF'}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.modeTabText, mode === 'ACTIVITY' && styles.selectedModeText]}>
                  Aktywność
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modeTab, mode === 'FULL_REST' && styles.selectedModeTab]}
                onPress={() => handleModeChange('FULL_REST')}
              >
                <Ionicons
                  name="bed"
                  size={15}
                  color={mode === 'FULL_REST' ? '#FFFFFF' : '#9CA3AF'}
                  style={{ marginRight: 4 }}
                />
                <Text style={[styles.modeTabText, mode === 'FULL_REST' && styles.selectedModeText]}>
                  Rest Day
                </Text>
              </TouchableOpacity>
            </View>

            {/* Nazwa pozycji */}
            <Text style={styles.fieldLabel}>Nazwa jednostki / aktywności</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="np. Push A, Spacer, Rower regeneracyjny"
              placeholderTextColor="#6B7280"
            />

            {/* SEKCJA: TRENING SIŁOWY */}
            {mode === 'WORKOUT' && (
              <View style={styles.templateSection}>
                <View style={styles.templateHeaderRow}>
                  <Text style={styles.fieldLabel}>Przypisz szablon treningu</Text>
                  <View style={styles.templateActions}>
                    <CustomButton
                      variant="glass"
                      size="sm"
                      icon={<Ionicons name="time-outline" size={13} color="#60A5FA" />}
                      title="Z historii"
                      onPress={() => setIsHistoryModalVisible(true)}
                    />
                    {onCreateNewTemplate && (
                      <CustomButton
                        variant="primary"
                        size="sm"
                        icon={<Ionicons name="add" size={13} color="#FFFFFF" />}
                        title="Nowy szablon"
                        onPress={() => {
                          onClose();
                          onCreateNewTemplate();
                        }}
                      />
                    )}
                  </View>
                </View>

                {isLoadingTemplates ? (
                  <View style={styles.inlineLoader}>
                    <ActivityIndicator size="small" color="#3B82F6" />
                  </View>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                    <TouchableOpacity
                      style={[styles.templateChip, !selectedTemplateId && styles.selectedChip]}
                      onPress={() => setSelectedTemplateId(null)}
                    >
                      <Text style={[styles.chipText, !selectedTemplateId && styles.selectedChipText]}>
                        Pusty trening (bez szablonu)
                      </Text>
                    </TouchableOpacity>

                    {templates.map((t) => {
                      const isSelected = selectedTemplateId === t.id;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          style={[styles.templateChip, isSelected && styles.selectedChip]}
                          onPress={() => {
                            setSelectedTemplateId(t.id);
                            setName(t.name);
                            if (t.description) {
                              setNotes(t.description);
                            }
                          }}
                        >
                          <Ionicons
                            name="bookmark"
                            size={12}
                            color={isSelected ? '#60A5FA' : '#9CA3AF'}
                            style={{ marginRight: 4 }}
                          />
                          <Text style={[styles.chipText, isSelected && styles.selectedChipText]} numberOfLines={1}>
                            {t.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            )}

            {/* SEKCJA: LEKKA AKTYWNOŚĆ */}
            {mode === 'ACTIVITY' && (
              <View style={styles.activitySection}>
                <Text style={styles.fieldLabel}>Wybierz rodzaj aktywności</Text>
                <View style={styles.activityPillsGrid}>
                  {RECOVERY_ACTIVITIES.map((act) => {
                    const isSelected = selectedActivity === act.type;
                    return (
                      <TouchableOpacity
                        key={act.type}
                        style={[styles.activitySelectPill, isSelected && styles.selectedActivityPill]}
                        onPress={() => handleActivitySelect(act.type)}
                      >
                        <Ionicons
                          name={act.icon}
                          size={15}
                          color={isSelected ? '#FFFFFF' : '#D1D5DB'}
                          style={{ marginRight: 6 }}
                        />
                        <Text style={[styles.activityPillLabel, isSelected && styles.selectedActivityLabel]}>
                          {act.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.metricsRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.fieldLabel}>Czas trwania (minuty)</Text>
                    <TextInput
                      style={styles.input}
                      value={duration}
                      onChangeText={setDuration}
                      placeholder="np. 45"
                      placeholderTextColor="#6B7280"
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={styles.fieldLabel}>Dystans w km (opcja)</Text>
                    <TextInput
                      style={styles.input}
                      value={distance}
                      onChangeText={setDistance}
                      placeholder="np. 5.0"
                      placeholderTextColor="#6B7280"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>
            )}

            {/* SEKCJA: PEŁNY ODPOCZYNEK */}
            {mode === 'FULL_REST' && (
              <View style={styles.restBanner}>
                <Ionicons name="bed" size={24} color="#10B981" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.restBannerTitle}>Dzień pełnego odpoczynku</Text>
                  <Text style={styles.restBannerSubtitle}>
                    Brak zaplanowanych treningów ani aktywności. Czas na całkowitą regenerację organizmu.
                  </Text>
                </View>
              </View>
            )}

            {/* Notatki */}
            <Text style={styles.fieldLabel}>Notatki i wskazówki (opcjonalnie)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="np. Tętno do 120 bpm, sauna, rozciąganie po spacerze"
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={3}
            />
          </ScrollView>

          <View style={styles.footer}>
            <CustomButton
              variant="ghost"
              size="md"
              title="Anuluj"
              onPress={onClose}
              style={{ flex: 1, marginRight: 8 }}
            />
            <CustomButton
              variant="primary"
              size="md"
              title="Dodaj pozycję"
              onPress={handleSave}
              style={{ flex: 1.5 }}
            />
          </View>
        </View>

        <WorkoutHistoryPickerModal
          visible={isHistoryModalVisible}
          onClose={() => setIsHistoryModalVisible(false)}
          onSelect={handleSelectFromHistory}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  selectedModeTab: {
    backgroundColor: '#2563EB',
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  selectedModeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D1D5DB',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#F9FAFB',
    fontSize: 14,
    marginBottom: 14,
  },
  textArea: {
    height: 75,
    textAlignVertical: 'top',
  },
  templateSection: {
    marginBottom: 14,
  },
  templateHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  templateActions: {
    flexDirection: 'row',
    gap: 6,
  },
  inlineLoader: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  chipScroll: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  selectedChip: {
    backgroundColor: '#1E3A8A',
    borderColor: '#3B82F6',
  },
  chipText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  selectedChipText: {
    color: '#60A5FA',
    fontWeight: '700',
  },
  activitySection: {
    marginBottom: 8,
  },
  activityPillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  activitySelectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selectedActivityPill: {
    backgroundColor: '#D97706',
    borderColor: '#F59E0B',
  },
  activityPillLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D1D5DB',
  },
  selectedActivityLabel: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
  },
  restBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  restBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 2,
  },
  restBannerSubtitle: {
    fontSize: 12,
    color: '#D1D5DB',
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
});
