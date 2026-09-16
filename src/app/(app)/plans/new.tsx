import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { CycleLengthSelector } from '../../../components/training-plans/CycleLengthSelector';
import { RestBetweenWorkoutsIndicator } from '../../../components/training-plans/RestBetweenWorkoutsIndicator';
import { DaySlotCard } from '../../../components/training-plans/DaySlotCard';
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
  const {
    draft,
    saveDraft,
    addDayToDraft,
    removeDayItemFromDraft,
    markDayFullRest,
    setCycleDays: setDraftCycleDays,
    clearDraft,
  } = usePlanDraft();
  const { connectionsList } = useConnections('trainer');

  const [name, setName] = useState(draft.name || '');
  const [description, setDescription] = useState(draft.description || '');
  const [cycleDays, setCycleDays] = useState(draft.cycleDays || 7);
  const [selectedTraineeId, setSelectedTraineeId] = useState<number | null>(
    draft.selectedTraineeId ?? (params.traineeId ? parseInt(params.traineeId, 10) : null)
  );
  const [days, setDays] = useState<PlanDayInput[]>(draft.days || []);

  const [modalState, setModalState] = useState<{
    visible: boolean;
    dayNumber: number;
    mode: 'WORKOUT' | 'ACTIVITY' | 'FULL_REST';
  }>({
    visible: false,
    dayNumber: 1,
    mode: 'WORKOUT',
  });

  useFocusEffect(
    useCallback(() => {
      if (draft.name) setName(draft.name);
      if (draft.description) setDescription(draft.description);
      if (draft.cycleDays) setCycleDays(draft.cycleDays);
      if (draft.selectedTraineeId !== null && draft.selectedTraineeId !== undefined) {
        setSelectedTraineeId(draft.selectedTraineeId);
      }
      setDays(draft.days || []);
    }, [draft])
  );

  const handleCycleDaysChange = (newDays: number) => {
    setCycleDays(newDays);
    setDraftCycleDays(newDays);
  };

  const handleOpenAddModal = (dayNumber: number, mode: 'WORKOUT' | 'ACTIVITY' | 'FULL_REST') => {
    setModalState({ visible: true, dayNumber, mode });
  };

  const handleSaveModalItem = (item: PlanDayInput) => {
    addDayToDraft(item);
  };

  const handleRemoveItem = (itemIndex: number) => {
    removeDayItemFromDraft(itemIndex);
  };

  const handleMarkFullRest = (dayNumber: number) => {
    markDayFullRest(dayNumber);
  };

  const handleSavePlan = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę planu treningowego.');
      return;
    }

    // Walidacja: każdy dzień 1..cycleDays musi mieć przynajmniej jedną aktywność/trening/rest
    const coveredDays = new Set(days.map((d) => d.dayNumber));
    const missingDays: number[] = [];
    for (let d = 1; d <= cycleDays; d++) {
      if (!coveredDays.has(d)) {
        missingDays.push(d);
      }
    }

    if (missingDays.length > 0) {
      Alert.alert(
        'Wymagane uzupełnienie dni',
        `Wszystkie ${cycleDays} dni cyklu muszą zostać zdefiniowane.\nBrakujące dni: ${missingDays.join(
          ', '
        )}.\n\nMożesz przypisać trening, lekką aktywność (np. spacer, rower) lub oznaczyć dany dzień jako Rest Day.`
      );
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      cycleDays,
      traineeId: selectedTraineeId || undefined,
      isActive: true,
      workouts: days,
    };

    const created = await createPlan(payload);
    if (created) {
      clearDraft();
      router.replace(`/plans/${created.id}` as any);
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
            placeholder="np. Cykl hipertroficzny, aktywna regeneracja w dni wolne"
            placeholderTextColor="#6B7280"
            multiline
            numberOfLines={2}
          />

          {/* Wybór podopiecznego (dla trenera) */}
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
                {connectionsList.map((conn) => {
                  const isSelected = selectedTraineeId === conn.trainee.id;
                  const tName = `${conn.trainee.name || ''} ${conn.trainee.surrname || ''}`.trim() || conn.trainee.email;
                  return (
                    <TouchableOpacity
                      key={conn.id}
                      style={[styles.traineeChip, isSelected && styles.selectedTraineeChip]}
                      onPress={() => setSelectedTraineeId(conn.trainee.id)}
                    >
                      <Text style={[styles.traineeChipText, isSelected && styles.selectedTraineeText]}>
                        {tName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Selektor długości cyklu */}
          <CycleLengthSelector cycleDays={cycleDays} onChange={handleCycleDaysChange} />

          {/* Wskaźnik przerw między treningami */}
          <RestBetweenWorkoutsIndicator cycleDays={cycleDays} days={days} />

          {/* Lista dni cyklu (1..cycleDays) */}
          <View style={styles.daysSectionHeader}>
            <Text style={styles.sectionTitle}>Rozpiska dni cyklu ({cycleDays} dni)</Text>
            <Text style={styles.sectionSubtitle}>
              Każdy dzień musi być określony. Możesz dodać kilka aktywności jednego dnia.
            </Text>
          </View>

          {Array.from({ length: cycleDays }, (_, i) => i + 1).map((dayNum) => {
            const dayItems = days
              .map((item, originalIndex) => ({ item, originalIndex }))
              .filter((entry) => entry.item.dayNumber === dayNum);

            return (
              <DaySlotCard
                key={dayNum}
                dayNumber={dayNum}
                items={dayItems.map((e) => e.item)}
                onAddWorkout={(d) => handleOpenAddModal(d, 'WORKOUT')}
                onAddActivity={(d) => handleOpenAddModal(d, 'ACTIVITY')}
                onMarkFullRest={handleMarkFullRest}
                onRemoveItem={(itemIdxInSlot) => {
                  const globalIdx = dayItems[itemIdxInSlot]?.originalIndex;
                  if (globalIdx !== undefined) {
                    handleRemoveItem(globalIdx);
                  }
                }}
              />
            );
          })}

          <CustomButton
            variant="primary"
            size="lg"
            title="Utwórz plan treningowy"
            isLoading={isLoading}
            onPress={handleSavePlan}
            style={{ marginTop: 12, marginBottom: 30 }}
          />
        </ScrollView>

        <AddDayModal
          visible={modalState.visible}
          dayNumber={modalState.dayNumber}
          initialMode={modalState.mode}
          onClose={() => setModalState((prev) => ({ ...prev, visible: false }))}
          onSave={handleSaveModalItem}
          onCreateNewTemplate={() => router.push('/workouts/templates/new' as any)}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { padding: 6, marginRight: 8 },
  title: { fontSize: 20, fontWeight: '800', color: '#F9FAFB' },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 110 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#D1D5DB',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
    marginBottom: 16,
  },
  textArea: { height: 68, textAlignVertical: 'top' },
  traineeSection: { marginBottom: 16 },
  traineeScroll: { flexDirection: 'row', marginTop: 4 },
  traineeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#374151',
    marginRight: 8,
  },
  selectedTraineeChip: { backgroundColor: '#2563EB' },
  traineeChipText: { fontSize: 13, color: '#D1D5DB' },
  selectedTraineeText: { color: '#FFFFFF', fontWeight: '700' },
  daysSectionHeader: { marginBottom: 12, marginTop: 6 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#F9FAFB' },
  sectionSubtitle: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
});
