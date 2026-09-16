import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import { FullWorkout } from '../../types/workout';
import { useWorkoutTemplates } from '../../hooks/useWorkoutTemplates';
import { WorkoutTemplate } from '../../types/workoutTemplate';

interface Props {
  visible: boolean;
  workout: FullWorkout | null;
  planId?: number;
  onClose: () => void;
  onSave: (
    workoutId: number,
    data: {
      name: string;
      description?: string;
      templateId?: number;
      syncWithTemplate?: boolean;
      activityType?: string;
      plannedDurationMinutes?: number;
      plannedDistanceKm?: number;
      isRestDay?: boolean;
    }
  ) => Promise<void>;
  onDelete?: (workoutId: number) => Promise<void>;
  onOpenTemplateEditor?: (templateId: number, workoutId: number) => void;
  onCreateTemplateFromDay?: (workoutId: number) => Promise<void>;
}

export default function EditDayModal({
  visible,
  workout,
  planId,
  onClose,
  onSave,
  onDelete,
  onOpenTemplateEditor,
  onCreateTemplateFromDay,
}: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [activityType, setActivityType] = useState<string>('FULL_REST');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [isChangingTemplate, setIsChangingTemplate] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);

  const { templates, isLoading: isLoadingTemplates } = useWorkoutTemplates(visible);

  useEffect(() => {
    if (workout) {
      setName(workout.name || '');
      setDescription(workout.description || '');
      setSelectedTemplateId(workout.template?.id || null);
      setActivityType(workout.activityType || (workout.isRestDay ? 'FULL_REST' : 'WORKOUT'));
      setDuration(workout.plannedDurationMinutes ? String(workout.plannedDurationMinutes) : '');
      setDistance(workout.plannedDistanceKm ? String(workout.plannedDistanceKm) : '');
      setIsChangingTemplate(false);
    }
  }, [workout, visible]);

  if (!workout) return null;

  const isRest = workout.isRestDay;
  const dayNumber = workout.dayNumber || 1;
  const currentTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    workout.template ||
    null;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Nazwa dnia nie może być pusta.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(workout.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        templateId: selectedTemplateId !== (workout.template?.id || null) ? (selectedTemplateId || undefined) : undefined,
        activityType,
        plannedDurationMinutes: duration.trim() ? parseInt(duration.trim(), 10) : undefined,
        plannedDistanceKm: distance.trim() ? parseFloat(distance.trim().replace(',', '.')) : undefined,
      });
      onClose();
    } catch (e: any) {
      Alert.alert('Błąd', e?.message || 'Nie udało się zaktualizować dnia.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectTemplate = (template: WorkoutTemplate) => {
    setSelectedTemplateId(template.id);
    setName(template.name);
    if (template.description) {
      setDescription(template.description);
    }
    setIsChangingTemplate(false);
  };

  const handleCreateTemplate = async () => {
    if (!onCreateTemplateFromDay) return;
    setIsCreatingTemplate(true);
    try {
      await onCreateTemplateFromDay(workout.id);
    } catch (e: any) {
      Alert.alert('Błąd', e?.message || 'Nie udało się utworzyć szablonu.');
    } finally {
      setIsCreatingTemplate(false);
    }
  };

  const handleDelete = () => {
    if (!onDelete) return;

    Alert.alert(
      'Usuń dzień z planu',
      `Czy na pewno chcesz usunąć Dzień ${dayNumber} (${workout.name}) z tego planu?`,
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Usuń',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await onDelete(workout.id);
              onClose();
            } catch (e: any) {
              Alert.alert('Błąd', e?.message || 'Nie udało się usunąć dnia z planu.');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Nagłówek modala */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={[styles.dayIconCircle, isRest ? styles.restCircle : styles.workoutCircle]}>
                <Ionicons
                  name={isRest ? 'leaf' : 'calendar'}
                  size={18}
                  color={isRest ? '#10B981' : '#3B82F6'}
                />
              </View>
              <View>
                <Text style={styles.headerSubtitle}>Edycja dnia w planie</Text>
                <Text style={styles.headerTitle}>Dzień {dayNumber}</Text>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            {/* Nazwa dnia */}
            <Text style={styles.label}>Nazwa dnia / jednostki</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder={isRest ? 'np. Dzień regeneracji' : 'np. Push A, FBW, Klatka + Triceps'}
              placeholderTextColor="#6B7280"
            />

            {/* Założenia / Opis */}
            <Text style={styles.label}>Wskazówki i założenia (opcjonalnie)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder={
                isRest
                  ? 'np. Spacer 30 min, sauna, nawodnienie'
                  : 'np. Skupienie na fazie ekscentrycznej, tempo 3-0-1-0'
              }
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={3}
            />

            {/* Metryki lekkiej aktywności */}
            {isRest && (
              <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.label}>Czas trwania (minuty)</Text>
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
                  <Text style={styles.label}>Dystans w km (opcja)</Text>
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
            )}

            {/* Sekcja: Szablon Treningowy dla dni treningowych */}
            {!isRest && (
              <View style={styles.templateSection}>
                <Text style={styles.sectionHeaderTitle}>Szablon treningowy</Text>

                {currentTemplate ? (
                  <View style={styles.currentTemplateCard}>
                    <View style={styles.templateTopRow}>
                      <Badge
                        variant="info"
                        size="sm"
                        icon={<Ionicons name="copy-outline" size={12} color="#3B82F6" />}
                        label="PRZYPISANY SZABLON"
                      />
                      <TouchableOpacity
                        onPress={() => setIsChangingTemplate(!isChangingTemplate)}
                        style={styles.changeTemplateBtn}
                      >
                        <Ionicons name="swap-horizontal" size={14} color="#9CA3AF" />
                        <Text style={styles.changeTemplateBtnText}>
                          {isChangingTemplate ? 'Anuluj' : 'Zmień'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.templateName}>{currentTemplate.name}</Text>
                    {currentTemplate.description ? (
                      <Text style={styles.templateDesc} numberOfLines={2}>
                        {currentTemplate.description}
                      </Text>
                    ) : null}

                    {/* Przycisk: Edytuj szablon */}
                    {onOpenTemplateEditor && (
                      <CustomButton
                        variant="primary"
                        size="md"
                        title="Edytuj ten szablon (ćwiczenia i serie)"
                        icon={<Ionicons name="create-outline" size={18} color="#FFFFFF" />}
                        onPress={() => {
                          onClose();
                          onOpenTemplateEditor(currentTemplate.id, workout.id);
                        }}
                        style={{ marginTop: 12 }}
                      />
                    )}
                  </View>
                ) : (
                  <View style={styles.noTemplateCard}>
                    <Ionicons name="alert-circle-outline" size={24} color="#F59E0B" />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.noTemplateTitle}>Brak przypisanego szablonu</Text>
                      <Text style={styles.noTemplateSubtitle}>
                        Przypisz szablon do tego dnia lub utwórz szablon z obecnych ćwiczeń.
                      </Text>
                    </View>
                  </View>
                )}

                {/* Wybór innego szablonu z listy */}
                {(!currentTemplate || isChangingTemplate) && (
                  <View style={styles.templatePickerContainer}>
                    <Text style={styles.pickerTitle}>Wybierz szablon z bazy:</Text>
                    {isLoadingTemplates ? (
                      <ActivityIndicator size="small" color="#3B82F6" style={{ marginVertical: 12 }} />
                    ) : templates.length === 0 ? (
                      <Text style={styles.emptyTemplatesText}>
                        Nie masz jeszcze żadnych szablonów treningowych.
                      </Text>
                    ) : (
                      templates.map((tpl) => {
                        const isSelected = tpl.id === selectedTemplateId;
                        return (
                          <TouchableOpacity
                            key={tpl.id}
                            style={[styles.templateChoiceItem, isSelected && styles.templateChoiceItemSelected]}
                            onPress={() => handleSelectTemplate(tpl)}
                          >
                            <Ionicons
                              name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                              size={18}
                              color={isSelected ? '#3B82F6' : '#6B7280'}
                            />
                            <Text
                              style={[
                                styles.templateChoiceItemText,
                                isSelected && styles.templateChoiceItemTextSelected,
                              ]}
                            >
                              {tpl.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })
                    )}

                    {/* Utwórz szablon z obecnych ćwiczeń dnia */}
                    {!currentTemplate && onCreateTemplateFromDay && (
                      <CustomButton
                        variant="outline"
                        size="md"
                        title="Zapisz ćwiczenia jako nowy szablon"
                        icon={<Ionicons name="bookmark-outline" size={16} color="#3B82F6" />}
                        onPress={handleCreateTemplate}
                        isLoading={isCreatingTemplate}
                        style={{ marginTop: 12 }}
                      />
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Przycisk usunięcia dnia */}
            {onDelete && (
              <CustomButton
                variant="danger"
                size="md"
                title="Usuń ten dzień z cyklu"
                icon={<Ionicons name="trash-outline" size={18} color="#EF4444" />}
                onPress={handleDelete}
                isLoading={isDeleting}
                disabled={isSaving}
                style={{ marginTop: 16 }}
              />
            )}

            {/* Przycisk zapisu */}
            <CustomButton
              variant="primary"
              size="lg"
              title="Zapisz zmiany w dniu"
              onPress={handleSave}
              isLoading={isSaving}
              disabled={isDeleting}
              style={{ marginTop: 14, marginBottom: 24 }}
            />
          </ScrollView>
        </View>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workoutCircle: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  restCircle: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  headerSubtitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  headerTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    paddingHorizontal: 20,
  },
  bodyContent: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  label: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  textArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  templateSection: {
    marginTop: 4,
    marginBottom: 16,
  },
  sectionHeaderTitle: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  currentTemplateCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  templateTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  templateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 5,
  },
  templateBadgeText: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  changeTemplateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  changeTemplateBtnText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  templateName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  templateDesc: {
    color: '#9CA3AF',
    fontSize: 12,
    marginBottom: 14,
    lineHeight: 16,
  },
  noTemplateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  noTemplateTitle: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '600',
  },
  noTemplateSubtitle: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  templatePickerContainer: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  pickerTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  emptyTemplatesText: {
    color: '#6B7280',
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  templateChoiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    marginBottom: 6,
    gap: 10,
  },
  templateChoiceItemSelected: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: 'rgba(59, 130, 246, 0.4)',
    borderWidth: 1,
  },
  templateChoiceItemText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
  },
  templateChoiceItemTextSelected: {
    color: '#F9FAFB',
    fontWeight: '600',
  },
});
