import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import AddDayModal from '../../../components/training-plans/AddDayModal';
import { useTrainingPlans } from '../../../hooks/useTrainingPlans';
import { usePlanDraft } from '../../../hooks/usePlanDraft';
import { useConnections } from '../../../hooks/useConnections';
import { useAuth } from '../../../context/AuthContext';
import { PlanDayInput } from '../../../types/trainingPlan';

export default function NewPlanScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ traineeId?: string }>();
  const { user } = useAuth();
  const isTrainer = user?.roles?.includes('ROLE_TRAINER');

  const { createPlan, isLoading } = useTrainingPlans();
  const { draft, saveDraft, clearDraft } = usePlanDraft();
  const { connectionsList } = useConnections('trainer');

  const [name, setName] = useState(draft.name || '');
  const [description, setDescription] = useState(draft.description || '');
  const [isActive, setIsActive] = useState(draft.isActive ?? true);
  const [selectedTraineeId, setSelectedTraineeId] = useState<number | null>(
    draft.selectedTraineeId ?? (params.traineeId ? parseInt(params.traineeId, 10) : null)
  );

  const [days, setDays] = useState<PlanDayInput[]>(draft.days || []);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (draft.name) setName(draft.name);
      if (draft.description) setDescription(draft.description);
      if (draft.isActive !== undefined) setIsActive(draft.isActive);
      if (draft.selectedTraineeId !== null && draft.selectedTraineeId !== undefined) {
        setSelectedTraineeId(draft.selectedTraineeId);
      }
      setDays(draft.days || []);
    }, [draft])
  );

  const handleAddDay = (dayData: PlanDayInput) => {
    setDays((prev) => {
      const updated = [...prev, dayData];
      saveDraft({ days: updated });
      return updated;
    });
  };

  const handleRemoveDay = (index: number) => {
    setDays((prev) => {
      const updated = prev
        .filter((_, idx) => idx !== index)
        .map((d, idx) => ({
          ...d,
          dayNumber: idx + 1,
        }));
      saveDraft({ days: updated });
      return updated;
    });
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę planu treningowego.');
      return;
    }

    if (days.length === 0) {
      Alert.alert('Brak dni', 'Dodaj przynajmniej jeden dzień do cyklu treningowego.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      traineeId: selectedTraineeId || undefined,
      isActive,
      workouts: days,
    };

    const created = await createPlan(payload);
    if (created) {
      clearDraft();
      Alert.alert('Sukces', 'Plan treningowy został pomyślnie utworzony!', [
        {
          text: 'OK',
          onPress: () => router.replace('/plans' as any),
        },
      ]);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Nagłówek */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.title}>Nowy Cykl Treningowy</Text>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Nazwa planu */}
          <Text style={styles.fieldLabel}>Nazwa cyklu / planu</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(text) => {
              setName(text);
              saveDraft({ name: text });
            }}
            placeholder="np. Push-Pull-Legs 6 dni, FBW 3x w tygodniu"
            placeholderTextColor="#6B7280"
          />

          {/* Opis */}
          <Text style={styles.fieldLabel}>Opis i założenia (opcjonalnie)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              saveDraft({ description: text });
            }}
            placeholder="np. Cykl hipertroficzny, progresja liniowa co tydzień, regeneracja w środy i niedziele"
            placeholderTextColor="#6B7280"
            multiline
            numberOfLines={3}
          />

          {/* Wybór podopiecznego (jeśli użytkownik to trener) */}
          {isTrainer && connectionsList.length > 0 && (
            <View style={styles.traineeSection}>
              <Text style={styles.fieldLabel}>Dla kogo układasz ten plan?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.traineeScroll}>
                <TouchableOpacity
                  style={[styles.traineeChip, !selectedTraineeId && styles.selectedTraineeChip]}
                  onPress={() => setSelectedTraineeId(null)}
                >
                  <Text style={[styles.traineeChipText, !selectedTraineeId && styles.selectedTraineeText]}>
                    Dla siebie
                  </Text>
                </TouchableOpacity>

                {connectionsList
                  .filter((c) => c.status === 'ACCEPTED')
                  .map((c) => {
                    const trainee = c.trainee;
                    const traineeName =
                      `${trainee?.name || ''} ${trainee?.surrname || ''}`.trim() || trainee?.email;
                    const isSelected = selectedTraineeId === trainee?.id;

                    return (
                      <TouchableOpacity
                        key={c.id}
                        style={[styles.traineeChip, isSelected && styles.selectedTraineeChip]}
                        onPress={() => setSelectedTraineeId(trainee?.id || null)}
                      >
                        <Ionicons
                          name="person"
                          size={14}
                          color={isSelected ? '#60A5FA' : '#9CA3AF'}
                          style={{ marginRight: 4 }}
                        />
                        <Text style={[styles.traineeChipText, isSelected && styles.selectedTraineeText]}>
                          {traineeName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
            </View>
          )}

          {/* Aktywacja planu */}
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchTitle}>Ustaw jako aktywny cykl</Text>
              <Text style={styles.switchDesc}>Będzie wyświetlany na górze Twojego planu</Text>
            </View>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: '#374151', true: '#10B981' }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Sekcja dni w cyklu */}
          <View style={styles.daysHeader}>
            <Text style={styles.sectionTitle}>Dni w cyklu ({days.length})</Text>
            <TouchableOpacity
              style={styles.addDayButton}
              onPress={() => setIsModalVisible(true)}
            >
              <Ionicons name="add-circle" size={18} color="#3B82F6" />
              <Text style={styles.addDayText}>Dodaj dzień</Text>
            </TouchableOpacity>
          </View>

          {days.length === 0 ? (
            <View style={styles.emptyDaysNotice}>
              <Ionicons name="calendar" size={32} color="#4B5563" style={{ marginBottom: 8 }} />
              <Text style={styles.emptyNoticeText}>
                Cykl jest jeszcze pusty. Dodaj kolejne dni treningowe lub dni odpoczynku (Rest Day).
              </Text>
            </View>
          ) : (
            days.map((day, idx) => (
              <View key={idx} style={[styles.dayItemCard, day.isRestDay && styles.restDayItem]}>
                <View style={styles.dayIconContainer}>
                  <Ionicons
                    name={day.isRestDay ? 'leaf' : 'barbell'}
                    size={20}
                    color={day.isRestDay ? '#10B981' : '#3B82F6'}
                  />
                </View>
                <View style={styles.dayItemDetails}>
                  <View style={styles.dayItemHeader}>
                    <Text style={styles.dayItemNumber}>Dzień {idx + 1}</Text>
                    {day.isRestDay && (
                      <View style={styles.restPill}>
                        <Text style={styles.restPillText}>REST</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.dayItemTitle}>{day.name}</Text>
                  {day.notes ? <Text style={styles.dayItemNotes}>{day.notes}</Text> : null}
                </View>
                <TouchableOpacity
                  style={styles.removeDayBtn}
                  onPress={() => handleRemoveDay(idx)}
                >
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))
          )}

          <CustomButton
            title={isLoading ? 'Tworzenie cyklu...' : 'Zapisz i utwórz cykl'}
            onPress={handleSave}
            disabled={isLoading}
            style={{ marginTop: 24, marginBottom: 40 }}
          />
        </ScrollView>

        <AddDayModal
          visible={isModalVisible}
          dayNumber={days.length + 1}
          onClose={() => setIsModalVisible(false)}
          onSave={handleAddDay}
          onCreateNewTemplate={() => {
            saveDraft({ name, description, isActive, selectedTraineeId, days });
            router.push(`/workouts/templates/new?returnToPlan=true&dayNumber=${days.length + 1}` as any);
          }}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 22,
    fontWeight: 'bold',
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  fieldLabel: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  traineeSection: {
    marginBottom: 16,
  },
  traineeScroll: {
    flexDirection: 'row',
    marginTop: 4,
  },
  traineeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  selectedTraineeChip: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderColor: '#3B82F6',
  },
  traineeChipText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  selectedTraineeText: {
    color: '#60A5FA',
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  switchTitle: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '600',
  },
  switchDesc: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  daysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  addDayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addDayText: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyDaysNotice: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  emptyNoticeText: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  dayItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  restDayItem: {
    borderLeftColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.04)',
  },
  dayIconContainer: {
    marginRight: 12,
  },
  dayItemDetails: {
    flex: 1,
  },
  dayItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dayItemNumber: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  restPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  restPillText: {
    color: '#10B981',
    fontSize: 9,
    fontWeight: '700',
  },
  dayItemTitle: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  dayItemNotes: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 4,
  },
  removeDayBtn: {
    padding: 8,
  },
});
