import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../../components/ui/GradientBackground';
import { CustomButton } from '../../../../components/ui/CustomButton';
import { Badge } from '../../../../components/ui/Badge';
import WorkoutHistoryPickerModal from '../../../../components/templates/WorkoutHistoryPickerModal';
import ExercisePickerModal from '../../../../components/templates/ExercisePickerModal';
import TemplateExerciseItem from '../../../../components/templates/TemplateExerciseItem';
import { useWorkoutTemplates } from '../../../../hooks/useWorkoutTemplates';
import { usePlanDraft } from '../../../../hooks/usePlanDraft';
import { Workout, Exercise, FullWorkout } from '../../../../types/workout';
import { TemplateExerciseDraft, CreateWorkoutTemplateInput } from '../../../../types/workoutTemplate';
import apiClient from '../../../../api/client';

export default function NewTemplateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnToPlan?: string; dayNumber?: string }>();
  const returnToPlan = params.returnToPlan === 'true';
  const targetDayNumber = params.dayNumber ? parseInt(params.dayNumber, 10) : undefined;

  const { createTemplate, createFromWorkout, isLoading } = useWorkoutTemplates(false);
  const { addDayToDraft } = usePlanDraft();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<TemplateExerciseDraft[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [isLoadingWorkout, setIsLoadingWorkout] = useState(false);

  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);
  const [isExercisePickerVisible, setIsExercisePickerVisible] = useState(false);

  // Czyszczenie pól formularza przy wejściu na ekran
  useFocusEffect(
    useCallback(() => {
      setName('');
      setDescription('');
      setExercises([]);
      setSelectedWorkout(null);
    }, [])
  );

  const handleSelectFromHistory = async (workout: Workout) => {
    setSelectedWorkout(workout);
    setName(workout.name);
    if (workout.notes) {
      setDescription(workout.notes);
    }

    setIsLoadingWorkout(true);
    try {
      const res = await apiClient.get<FullWorkout>(`/workouts/${workout.id}`);
      const full = res.data;
      if (full && full.workoutExercises && full.workoutExercises.length > 0) {
        const mapped: TemplateExerciseDraft[] = full.workoutExercises.map((we, idx) => ({
          localId: `hist_${we.exercise.id}_${Date.now()}_${idx}`,
          exercise: we.exercise,
          notes: we.notes || undefined,
          sets: (we.workoutExerciseSets || []).map((s, sIdx) => ({
            setNumber: s.setNumber || sIdx + 1,
            reps: s.reps || 10,
            weight: s.weight || 0,
            tempo: s.tempo || undefined,
          })),
        }));
        setExercises(mapped);
      }
    } catch (e) {
      console.error('Błąd pobierania szczegółów treningu z historii:', e);
    } finally {
      setIsLoadingWorkout(false);
    }
  };

  const handleAddExercises = (selectedList: Exercise[]) => {
    const newDrafts: TemplateExerciseDraft[] = selectedList.map((ex, i) => ({
      localId: `new_${ex.id}_${Date.now()}_${i}`,
      exercise: ex,
      sets: [
        { setNumber: 1, reps: 10, weight: 0 },
        { setNumber: 2, reps: 10, weight: 0 },
        { setNumber: 3, reps: 10, weight: 0 },
      ],
    }));
    setExercises((prev) => [...prev, ...newDrafts]);
  };

  const handleUpdateNotes = (localId: string, notes: string) => {
    setExercises((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, notes } : item))
    );
  };

  const handleAddSet = (localId: string) => {
    setExercises((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        const lastSet = item.sets[item.sets.length - 1];
        const newSet = {
          setNumber: item.sets.length + 1,
          reps: lastSet ? lastSet.reps : 10,
          weight: lastSet ? lastSet.weight : 0,
        };
        return { ...item, sets: [...item.sets, newSet] };
      })
    );
  };

  const handleRemoveSet = (localId: string, setIndex: number) => {
    setExercises((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        const updatedSets = item.sets
          .filter((_, idx) => idx !== setIndex)
          .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...item, sets: updatedSets };
      })
    );
  };

  const handleUpdateSet = (
    localId: string,
    setIndex: number,
    field: 'weight' | 'reps',
    value: number
  ) => {
    setExercises((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        const updatedSets = [...item.sets];
        updatedSets[setIndex] = { ...updatedSets[setIndex], [field]: value };
        return { ...item, sets: updatedSets };
      })
    );
  };

  const handleRemoveExercise = (localId: string) => {
    setExercises((prev) => prev.filter((item) => item.localId !== localId));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę szablonu treningowego.');
      return;
    }

    if (exercises.length === 0 && !selectedWorkout) {
      Alert.alert('Błąd', 'Dodaj co najmniej jedno ćwiczenie do szablonu lub wybierz trening z historii.');
      return;
    }

    let createdTemplate = null;

    if (exercises.length > 0) {
      const payload: CreateWorkoutTemplateInput = {
        name: name.trim(),
        description: description.trim() || undefined,
        exercises: exercises.map((ex, idx) => ({
          exerciseId: ex.exercise.id,
          orderIndex: idx,
          notes: ex.notes || undefined,
          sets: ex.sets.map((s, sIdx) => ({
            setNumber: s.setNumber || sIdx + 1,
            reps: Number(s.reps) || 0,
            weight: Number(s.weight) || 0,
            tempo: s.tempo || undefined,
          })),
        })),
      };
      createdTemplate = await createTemplate(payload);
    } else if (selectedWorkout) {
      createdTemplate = await createFromWorkout(selectedWorkout.id, name.trim());
    }

    if (createdTemplate) {
      setName('');
      setDescription('');
      setExercises([]);
      setSelectedWorkout(null);

      if (returnToPlan) {
        addDayToDraft({
          name: createdTemplate.name,
          dayNumber: targetDayNumber,
          templateId: createdTemplate.id,
          isRestDay: false,
          notes: createdTemplate.description || undefined,
        });
        router.replace('/plans/new' as any);
      } else {
        Alert.alert('Sukces', `Szablon "${createdTemplate.name}" został utworzony!`, [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      }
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
          <Text style={styles.title}>Nowy Szablon Treningu</Text>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Wybór z historii */}
          <TouchableOpacity
            style={styles.historyCard}
            onPress={() => setIsHistoryModalVisible(true)}
          >
            <View style={styles.historyIconBox}>
              <Ionicons name="time-outline" size={24} color="#3B82F6" />
            </View>
            <View style={styles.historyDetails}>
              <Text style={styles.historyTitle}>
                {selectedWorkout ? 'Zmieniono z historii' : 'Wypełnij z historii treningów'}
              </Text>
              <Text style={styles.historySub}>
                {selectedWorkout
                  ? `Wybrano: ${selectedWorkout.name} (kliknij, aby zmienić)`
                  : 'Załaduj ćwiczenia i serie z wcześniej odbytego treningu'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#6B7280" />
          </TouchableOpacity>

          {isLoadingWorkout && (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color="#3B82F6" />
              <Text style={styles.loadingText}>Ładowanie ćwiczeń z treningu...</Text>
            </View>
          )}

          {/* Formularz główny */}
          <Text style={styles.fieldLabel}>Nazwa szablonu</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="np. Klatka + Triceps, FBW A"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.fieldLabel}>Opis / Założenia (opcjonalnie)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="np. Skupienie na górnej części klatki, przerwy 90-120s"
            placeholderTextColor="#6B7280"
            multiline
            numberOfLines={3}
          />

          {/* Sekcja ćwiczeń */}
          <View style={styles.exercisesSectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Ćwiczenia w szablonie</Text>
              <View style={{ marginTop: 4 }}>
                <Badge
                  variant={exercises.length > 0 ? 'info' : 'neutral'}
                  size="sm"
                  label={exercises.length === 0 ? 'Brak ćwiczeń' : `${exercises.length} ćwiczeń`}
                />
              </View>
            </View>

            <CustomButton
              variant="primary"
              size="sm"
              icon={<Ionicons name="add" size={16} color="#FFFFFF" />}
              title="Dodaj ćwiczenie"
              onPress={() => setIsExercisePickerVisible(true)}
            />
          </View>

          {exercises.length === 0 ? (
            <View style={styles.emptyExercisesCard}>
              <Ionicons name="barbell-outline" size={36} color="#4B5563" style={{ marginBottom: 8 }} />
              <Text style={styles.emptyExercisesTitle}>Brak dodanych ćwiczeń</Text>
              <Text style={styles.emptyExercisesSub}>
                Kliknij „Dodaj ćwiczenie” powyżej lub skorzystaj z historii treningów, aby skompletować szablon.
              </Text>
            </View>
          ) : (
            exercises.map((item, index) => (
              <TemplateExerciseItem
                key={item.localId}
                index={index}
                item={item}
                onUpdateNotes={(notes) => handleUpdateNotes(item.localId, notes)}
                onAddSet={() => handleAddSet(item.localId)}
                onRemoveSet={(setIdx) => handleRemoveSet(item.localId, setIdx)}
                onUpdateSet={(setIdx, field, val) => handleUpdateSet(item.localId, setIdx, field, val)}
                onRemoveExercise={() => handleRemoveExercise(item.localId)}
              />
            ))
          )}

          <CustomButton
            title={
              isLoading
                ? 'Zapisywanie szablonu...'
                : returnToPlan
                ? 'Zapisz i dodaj do planu'
                : 'Zapisz szablon'
            }
            onPress={handleSave}
            disabled={isLoading}
            style={{ marginTop: 24, marginBottom: 40 }}
          />
        </ScrollView>

        <WorkoutHistoryPickerModal
          visible={isHistoryModalVisible}
          onClose={() => setIsHistoryModalVisible(false)}
          onSelect={handleSelectFromHistory}
        />

        <ExercisePickerModal
          visible={isExercisePickerVisible}
          onClose={() => setIsExercisePickerVisible(false)}
          onAddExercises={handleAddExercises}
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  backButton: { padding: 4, marginRight: 12 },
  title: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  historyIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyDetails: {
    flex: 1,
  },
  historyTitle: {
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '600',
  },
  historySub: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  loadingText: {
    color: '#3B82F6',
    fontSize: 13,
  },
  fieldLabel: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  exercisesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#F9FAFB',
    fontSize: 17,
    fontWeight: '700',
  },
  emptyExercisesCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    marginBottom: 16,
  },
  emptyExercisesTitle: {
    color: '#E5E7EB',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptyExercisesSub: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
