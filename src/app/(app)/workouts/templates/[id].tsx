import React, { useState, useEffect, useCallback } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { GradientBackground } from '../../../../components/ui/GradientBackground';
import { CustomButton } from '../../../../components/ui/CustomButton';
import { Badge } from '../../../../components/ui/Badge';
import ExercisePickerModal from '../../../../components/templates/ExercisePickerModal';
import TemplateExerciseItem from '../../../../components/templates/TemplateExerciseItem';
import { useWorkoutTemplates } from '../../../../hooks/useWorkoutTemplates';
import { Exercise } from '../../../../types/workout';
import { TemplateExerciseDraft, CreateWorkoutTemplateInput } from '../../../../types/workoutTemplate';
import apiClient from '../../../../api/client';

export default function EditTemplateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; workoutId?: string; planId?: string }>();
  const templateId = parseInt(params.id, 10);
  const workoutId = params.workoutId ? parseInt(params.workoutId, 10) : undefined;
  const planId = params.planId ? parseInt(params.planId, 10) : undefined;

  const { fetchTemplateDetails, updateTemplate, isLoading } = useWorkoutTemplates(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState<TemplateExerciseDraft[]>([]);
  const [isExercisePickerVisible, setIsExercisePickerVisible] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(true);

  const loadDetails = useCallback(async () => {
    if (!templateId) return;
    setIsLoadingDetails(true);
    const template = await fetchTemplateDetails(templateId);
    if (template) {
      setName(template.name);
      setDescription(template.description || '');

      const mapped: TemplateExerciseDraft[] = (template.exercises || []).map((te, idx) => ({
        localId: `te_${te.exercise?.id || idx}_${te.id || Date.now()}`,
        exercise: te.exercise,
        notes: te.notes || undefined,
        sets: (te.sets || []).map((s, sIdx) => ({
          setNumber: s.setNumber || sIdx + 1,
          reps: s.reps ?? 10,
          weight: s.weight ?? 0,
          tempo: s.tempo || undefined,
        })),
      }));
      setExercises(mapped);
    }
    setIsLoadingDetails(false);
  }, [templateId, fetchTemplateDetails]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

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

    if (exercises.length === 0) {
      Alert.alert('Błąd', 'Dodaj co najmniej jedno ćwiczenie do szablonu.');
      return;
    }

    const payload: Partial<CreateWorkoutTemplateInput> = {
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

    const updated = await updateTemplate(templateId, payload);
    if (updated) {
      // Jeśli przyszliśmy z dnia planu, synchronizujemy dzień planu z szablonem
      if (workoutId) {
        try {
          await apiClient.patch(`/training-plans/workouts/${workoutId}`, {
            syncWithTemplate: true,
          });
        } catch (e) {
          console.error('Błąd synchronizacji dnia planu z szablonem:', e);
        }
      }

      // Natychmiastowy powrót do wcześniejszej zakładki/planu
      if (planId) {
        router.replace(`/plans/${planId}` as any);
      } else {
        router.back();
      }
    }
  };

  if (isLoadingDetails) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Ładowanie szablonu...</Text>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Nagłówek */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.title}>Edycja Szablonu</Text>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Nazwa */}
          <Text style={styles.fieldLabel}>Nazwa szablonu</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="np. Klatka + Triceps, FBW A"
            placeholderTextColor="#6B7280"
          />

          {/* Opis */}
          <Text style={styles.fieldLabel}>Opis / Założenia (opcjonalnie)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="np. Skupienie na fazie ekscentrycznej, tempo 3-0-1-0"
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
                Kliknij „Dodaj ćwiczenie” powyżej, aby ułożyć plan tego szablonu.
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
                ? 'Zapisywanie...'
                : planId
                ? 'Zakończ zmiany i wróć do planu'
                : 'Zakończ i zapisz zmiany'
            }
            onPress={handleSave}
            disabled={isLoading}
            style={{ marginTop: 24, marginBottom: 40 }}
          />
        </ScrollView>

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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#9CA3AF',
    marginTop: 12,
    fontSize: 14,
  },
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
