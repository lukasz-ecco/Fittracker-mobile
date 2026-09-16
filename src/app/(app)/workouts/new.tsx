import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import ExerciseAutocomplete from '../../../components/workouts/ExerciseAutocomplete';
import WorkoutDraftExerciseItem from '../../../components/workouts/WorkoutDraftExerciseItem';
import WorkoutTemplatePickerModal from '../../../components/workouts/WorkoutTemplatePickerModal';
import PlanWorkoutRecommendationCard from '../../../components/workouts/PlanWorkoutRecommendationCard';
import { useNewWorkout } from '../../../hooks/useNewWorkout';
import { useWorkoutTemplates } from '../../../hooks/useWorkoutTemplates';
import { usePlanWorkoutLauncher } from '../../../hooks/usePlanWorkoutLauncher';
import { FullWorkout } from '../../../types/workout';

export default function NewWorkoutScreen() {
  const router = useRouter();
  const [isTemplatePickerVisible, setIsTemplatePickerVisible] = useState(false);

  const {
    name,
    setName,
    description,
    setDescription,
    exercises,
    isLoadingHistory,
    isSubmitting,
    error,
    handleAddExercise,
    handleUpdateNotes,
    handleAddSet,
    handleRemoveSet,
    handleUpdateSet,
    handleRemoveExercise,
    handleImportTemplate,
    handleCreateWorkout,
  } = useNewWorkout();

  const { createTemplate, isLoading: isSavingTemplate } = useWorkoutTemplates(false);
  const {
    recommendation,
    isStarting: isStartingFromPlan,
    startWorkoutFromPlan,
  } = usePlanWorkoutLauncher();

  const handleOpenTemplatePicker = () => setIsTemplatePickerVisible(true);

  const handleLoadPlanWorkoutToDraft = (planWorkout: FullWorkout) => {
    setName(planWorkout.name);
    if (planWorkout.description) {
      setDescription(planWorkout.description);
    }
    if (planWorkout.workoutExercises && planWorkout.workoutExercises.length > 0) {
      handleImportTemplate({
        id: planWorkout.id,
        name: planWorkout.name,
        description: planWorkout.description,
        exercises: planWorkout.workoutExercises.map((we, idx) => ({
          id: we.id || idx,
          exercise: we.exercise,
          orderIndex: we.orderIndex || idx + 1,
          notes: we.notes || undefined,
          sets: (we.workoutExerciseSets || []).map((s, sIdx) => ({
            id: s.id || sIdx,
            setNumber: s.setNumber || sIdx + 1,
            reps: s.reps || 8,
            weight: s.weight || 0,
          })),
        })),
      } as any);
    }
  };

  const handleStart = async () => {
    if (exercises.length === 0) {
      Alert.alert('Brak ćwiczeń', 'Dodaj przynajmniej jedno ćwiczenie przed rozpoczęciem treningu.');
      return;
    }

    const created = await handleCreateWorkout();
    if (created && created.id) {
      router.replace({
        pathname: '/workouts/active',
        params: { id: created.id },
      } as any);
    }
  };

  const handleSaveAsTemplate = () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę treningu / szablonu.');
      return;
    }
    if (exercises.length === 0) {
      Alert.alert('Brak ćwiczeń', 'Dodaj przynajmniej jedno ćwiczenie przed zapisaniem szablonu.');
      return;
    }

    Alert.alert(
      'Zapisz jako szablon',
      `Czy chcesz zapisać ten trening "${name.trim()}" jako szablon treningowy do wielokrotnego użytku w planach?`,
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Zapisz',
          onPress: async () => {
            const template = await createTemplate({
              name: name.trim(),
              description: description.trim() || undefined,
              exercises: exercises.map((item, idx) => ({
                exerciseId: item.exercise.id,
                orderIndex: idx + 1,
                notes: item.notes?.trim() || undefined,
                sets: item.sets.map((s, sIdx) => ({
                  setNumber: sIdx + 1,
                  reps: s.reps || 8,
                  weight: s.weight !== null && s.weight !== undefined ? s.weight : 0,
                })),
              })),
            });

            if (template) {
              Alert.alert('Sukces', `Szablon "${template.name}" został utworzony i jest dostępny w planach treningowych!`);
            }
          },
        },
      ]
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={styles.header}>
            <Ionicons
              name="arrow-back"
              size={28}
              color="#F9FAFB"
              onPress={() => router.back()}
              style={styles.backIcon}
            />
            <Text style={styles.title}>Nowy Trening</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleOpenTemplatePicker}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.headerActionBtn}
              >
                <Ionicons name="folder-open-outline" size={23} color="#93C5FD" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveAsTemplate}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                disabled={isSavingTemplate || isSubmitting}
              >
                <Ionicons name="bookmark-outline" size={23} color="#93C5FD" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            {/* Rekomendacja z aktywnego planu treningowego */}
            {recommendation?.hasActivePlan && recommendation.recommendedWorkout && (
              <>
                <View style={styles.planSectionHeader}>
                  <Ionicons name="barbell-outline" size={18} color="#60A5FA" style={{ marginRight: 6 }} />
                  <Text style={styles.planSectionTitle}>Twój Aktywny Cykl Treningowy</Text>
                </View>
                <PlanWorkoutRecommendationCard
                  recommendation={recommendation}
                  onStartWorkout={startWorkoutFromPlan}
                  onLoadToDraft={handleLoadPlanWorkoutToDraft}
                  isStarting={isStartingFromPlan}
                />
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>LUB TRENING SPONTANICZNY</Text>
                  <View style={styles.dividerLine} />
                </View>
              </>
            )}

            {/* Workout Name */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nazwa treningu</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Np. Klatka i triceps"
                placeholderTextColor="#6B7280"
              />
            </View>

            {/* Workout Notes */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Notatki (opcjonalnie)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Dodatkowe informacje, założenia..."
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Exercises Section */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Ćwiczenia w treningu</Text>
                {exercises.length > 0 ? (
                  <Text style={styles.exerciseCountText}>
                    ({exercises.length})
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.importTemplateBtn}
                onPress={handleOpenTemplatePicker}
                activeOpacity={0.7}
              >
                <Ionicons name="folder-open-outline" size={15} color="#93C5FD" style={{ marginRight: 5 }} />
                <Text style={styles.importTemplateBtnText}>Importuj z szablonu</Text>
              </TouchableOpacity>
            </View>

            {/* Autocomplete Input */}
            <ExerciseAutocomplete
              onSelectExercise={handleAddExercise}
              disabled={isLoadingHistory || isSubmitting}
            />

            {isLoadingHistory && (
              <View style={styles.loadingIndicator}>
                <ActivityIndicator size="small" color="#3B82F6" />
                <Text style={styles.loadingText}>Pobieram historię ćwiczenia...</Text>
              </View>
            )}

            {/* Draft Exercises List */}
            {exercises.map((item, index) => (
              <WorkoutDraftExerciseItem
                key={`${item.exercise.id}_${index}`}
                index={index}
                item={item}
                onUpdateNotes={(notes) => handleUpdateNotes(index, notes)}
                onAddSet={() => handleAddSet(index)}
                onRemoveSet={(setIndex) => handleRemoveSet(index, setIndex)}
                onUpdateSet={(setIndex, field, value) =>
                  handleUpdateSet(index, setIndex, field, value)
                }
                onRemoveExercise={() => handleRemoveExercise(index)}
              />
            ))}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Submit & Template Action Buttons */}
            <CustomButton
              title="Rozpocznij Trening"
              icon={<Ionicons name="play" size={20} color="#FFFFFF" />}
              onPress={handleStart}
              isLoading={isSubmitting}
              size="lg"
              variant="primary"
              style={styles.submitButton}
            />

            <CustomButton
              title="Zapisz jako szablon"
              icon={<Ionicons name="bookmark-outline" size={18} color="#93C5FD" />}
              onPress={handleSaveAsTemplate}
              isLoading={isSavingTemplate}
              size="lg"
              variant="secondary"
              style={styles.templateButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <WorkoutTemplatePickerModal
        visible={isTemplatePickerVisible}
        onClose={() => setIsTemplatePickerVisible(false)}
        onSelect={(template) => {
          setIsTemplatePickerVisible(false);
          handleImportTemplate(template);
        }}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerActionBtn: {
    padding: 4,
  },
  backIcon: {
    padding: 4,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 22,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#D1D5DB',
    fontSize: 15,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    color: '#F9FAFB',
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },
  textArea: {
    height: 80,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    marginTop: 6,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    color: '#F9FAFB',
    fontSize: 17,
    fontWeight: '700',
  },
  exerciseCountText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '500',
  },
  importTemplateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  importTemplateBtnText: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: '600',
  },
  loadingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    gap: 8,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 10,
  },
  submitButton: {
    marginTop: 24,
  },
  templateButton: {
    marginTop: 12,
    marginBottom: 110,
  },
  planSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  planSectionTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  dividerText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '700',
    marginHorizontal: 10,
    letterSpacing: 0.8,
  },
});
