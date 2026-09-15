import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { PlanDayInput } from '../../types/trainingPlan';
import { useWorkoutTemplates } from '../../hooks/useWorkoutTemplates';
import WorkoutHistoryPickerModal from '../templates/WorkoutHistoryPickerModal';
import { Workout } from '../../types/workout';

interface Props {
  visible: boolean;
  dayNumber: number;
  onClose: () => void;
  onSave: (dayData: PlanDayInput) => void;
  onCreateNewTemplate?: () => void;
}

export default function AddDayModal({
  visible,
  dayNumber,
  onClose,
  onSave,
  onCreateNewTemplate,
}: Props) {
  const { templates, isLoading: isLoadingTemplates, fetchTemplates, createFromWorkout } = useWorkoutTemplates(false);

  const [isRestDay, setIsRestDay] = useState(false);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);

  useEffect(() => {
    if (visible) {
      setIsRestDay(false);
      setName(`Dzień ${dayNumber} - Trening`);
      setNotes('');
      setSelectedTemplateId(null);
      fetchTemplates();
    }
  }, [visible, dayNumber, fetchTemplates]);

  const handleToggleRest = (value: boolean) => {
    setIsRestDay(value);
    if (value) {
      setName(`Dzień ${dayNumber} - Odpoczynek`);
      setSelectedTemplateId(null);
    } else {
      setName(`Dzień ${dayNumber} - Trening`);
    }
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
    onSave({
      name: name.trim() || (isRestDay ? `Dzień ${dayNumber} - Odpoczynek` : `Dzień ${dayNumber}`),
      dayNumber,
      isRestDay,
      notes: notes.trim() || undefined,
      templateId: !isRestDay && selectedTemplateId ? selectedTemplateId : undefined,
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
            {/* Przełącznik Rest Day */}
            <View style={styles.switchRow}>
              <View style={styles.switchLabelContainer}>
                <Ionicons
                  name={isRestDay ? 'leaf' : 'barbell'}
                  size={20}
                  color={isRestDay ? '#10B981' : '#3B82F6'}
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.label}>
                  {isRestDay ? 'Dzień regeneracji (Rest Day)' : 'Dzień treningowy'}
                </Text>
              </View>
              <Switch
                value={isRestDay}
                onValueChange={handleToggleRest}
                trackColor={{ false: '#374151', true: '#10B981' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Nazwa dnia */}
            <Text style={styles.fieldLabel}>Nazwa dnia / jednostki</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={isRestDay ? 'np. Odpoczynek i regeneracja' : 'np. Push A - Klatka i Triceps'}
              placeholderTextColor="#6B7280"
            />

            {/* Wybór szablonu treningu (tylko dedykowane szablony) */}
            {!isRestDay && (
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
                        Pusty dzień (bez szablonu)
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

            {/* Notatki / Dodatkowe informacje */}
            <Text style={styles.fieldLabel}>
              {isRestDay ? 'Zalecenia regeneracyjne / notatki' : 'Wskazówki trenerskie / założenia'}
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder={
                isRestDay
                  ? 'np. Spacer 10 000 kroków, rollowanie, sauna, nawodnienie'
                  : 'np. Ciężary 80% CM, przerwy 2-3 min, skup się na technice'
              }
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
              title="Dodaj do cyklu"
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
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  switchLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '600',
  },
  fieldLabel: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  templateSection: {
    marginBottom: 16,
  },
  templateHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  templateActions: {
    flexDirection: 'row',
    gap: 6,
  },
  inlineLoader: {
    paddingVertical: 12,
  },
  chipScroll: {
    flexDirection: 'row',
    marginTop: 4,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedChip: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderColor: '#3B82F6',
  },
  chipText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  selectedChipText: {
    color: '#60A5FA',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
});
