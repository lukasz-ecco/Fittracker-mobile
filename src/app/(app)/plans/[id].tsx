import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Badge } from '../../../components/ui/Badge';
import PlanDayCard from '../../../components/training-plans/PlanDayCard';
import AddDayModal from '../../../components/training-plans/AddDayModal';
import EditDayModal from '../../../components/training-plans/EditDayModal';
import ProgressionModal from '../../../components/training-plans/ProgressionModal';
import { RestBetweenWorkoutsIndicator } from '../../../components/training-plans/RestBetweenWorkoutsIndicator';
import { useTrainingPlans } from '../../../hooks/useTrainingPlans';
import { useWorkoutTemplates } from '../../../hooks/useWorkoutTemplates';
import { usePlanProgression } from '../../../hooks/usePlanProgression';
import { TrainingPlan, PlanDayInput } from '../../../types/trainingPlan';
import { SaveProgressionDto } from '../../../types/progression';
import { FullWorkout } from '../../../types/workout';
import apiClient from '../../../api/client';

export default function PlanDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const planId = parseInt(id, 10);

  const { fetchPlanDetails, activatePlan, deletePlan, addDayToPlan, isLoading } = useTrainingPlans();
  const { createFromWorkout } = useWorkoutTemplates(false);
  const { saveProgression, deleteProgression } = usePlanProgression();

  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [selectedWorkoutToEdit, setSelectedWorkoutToEdit] = useState<any | null>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const [progressionExercise, setProgressionExercise] = useState<any | null>(null);
  const [isProgressionModalVisible, setIsProgressionModalVisible] = useState(false);

  const loadPlan = useCallback(async () => {
    if (!planId) return;
    const data = await fetchPlanDetails(planId);
    if (data) {
      setPlan(data);
    }
  }, [planId, fetchPlanDetails]);

  const handleOpenProgressionModal = (exercise: any) => {
    setProgressionExercise(exercise);
    setIsProgressionModalVisible(true);
  };

  const handleSaveProgression = async (dto: SaveProgressionDto) => {
    if (!progressionExercise) return;
    const res = await saveProgression(progressionExercise.id, dto);
    if (res) {
      loadPlan();
    }
  };

  const handleDeleteProgression = async () => {
    if (!progressionExercise) return;
    const success = await deleteProgression(progressionExercise.id);
    if (success) {
      loadPlan();
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPlan();
    }, [loadPlan])
  );

  const handleActivate = async () => {
    if (!plan) return;
    setIsActivating(true);
    const success = await activatePlan(plan.id);
    if (success) {
      loadPlan();
    }
    setIsActivating(false);
  };

  const handleDelete = () => {
    if (!plan) return;
    Alert.alert('Usuń plan', `Czy na pewno chcesz usunąć plan "${plan.name}"?`, [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: async () => {
          const success = await deletePlan(plan.id);
          if (success) {
            router.replace('/plans' as any);
          }
        },
      },
    ]);
  };

  const handleAddDay = async (dayData: PlanDayInput) => {
    if (!plan) return;
    const newDay = await addDayToPlan(plan.id, dayData);
    if (newDay) {
      loadPlan();
    }
  };

  const handleOpenEditModal = (day: any) => {
    setSelectedWorkoutToEdit(day);
    setIsEditModalVisible(true);
  };

  const handleSaveDayEdit = async (
    dayId: number,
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
  ) => {
    await apiClient.patch(`/training-plans/days/${dayId}`, data);
    await loadPlan();
  };

  const handleDeleteDay = async (dayId: number) => {
    await apiClient.delete(`/training-plans/days/${dayId}`);
    await loadPlan();
  };

  const handleOpenTemplateEditor = (templateId: number, dayId: number) => {
    router.push(`/workouts/templates/${templateId}?workoutId=${dayId}&planId=${planId}` as any);
  };

  const handleCreateTemplateFromDay = async (dayId: number) => {
    const template = await createFromWorkout(dayId);
    if (template) {
      await apiClient.patch(`/training-plans/days/${dayId}`, { templateId: template.id });
      await loadPlan();
      router.push(`/workouts/templates/${template.id}?workoutId=${dayId}&planId=${planId}` as any);
    }
  };

  if (isLoading && !plan) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </SafeAreaView>
      </GradientBackground>
    );
  }

  if (!plan) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.centerContainer}>
          <Text style={styles.errorText}>Nie znaleziono planu treningowego.</Text>
          <CustomButton title="Wróć" onPress={() => router.back()} style={{ marginTop: 16 }} />
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const isCreatedByTrainer = plan.creator && plan.creator.id !== plan.user?.id;
  const trainerName = isCreatedByTrainer
    ? `${plan.creator?.name || ''} ${plan.creator?.surrname || ''}`.trim() || plan.creator?.email
    : null;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Nagłówek */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {plan.name}
          </Text>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Karta informacyjna o planie */}
          <View style={[styles.infoCard, plan.isActive && styles.activeInfoCard]}>
            <View style={styles.infoHeader}>
              <View style={styles.titleArea}>
                <Text style={styles.planTitle}>{plan.name}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  <Badge
                    variant="info"
                    size="sm"
                    label={`Cykl: ${plan.cycleDays || 7} dni`}
                  />
                  {trainerName && (
                    <Badge
                      variant="purple"
                      size="sm"
                      icon={<Ionicons name="shield-checkmark" size={13} color="#C084FC" />}
                      label={`Trener: ${trainerName}`}
                    />
                  )}
                </View>
              </View>

              {plan.isActive ? (
                <Badge
                  variant="success"
                  size="md"
                  icon={<Ionicons name="checkmark-circle" size={15} color="#10B981" />}
                  label="Aktywny cykl"
                />
              ) : (
                <CustomButton
                  variant="outline"
                  size="sm"
                  icon={<Ionicons name="flash-outline" size={14} color="#3B82F6" />}
                  title="Ustaw jako aktywny"
                  isLoading={isActivating}
                  onPress={handleActivate}
                />
              )}
            </View>

            {plan.description ? <Text style={styles.planDescription}>{plan.description}</Text> : null}
          </View>

          {/* Podsumowanie przerw w cyklu */}
          <RestBetweenWorkoutsIndicator
            cycleDays={plan.cycleDays || 7}
            days={(plan.days || []).map((w) => ({
              dayNumber: w.dayNumber || 1,
              name: w.name,
              isRestDay: w.isRestDay,
              activityType: (w.activityType as any) || (w.isRestDay ? 'FULL_REST' : 'WORKOUT'),
            }))}
          />

          {/* Dni w cyklu */}
          <View style={styles.daysHeader}>
            <Text style={styles.sectionTitle}>
              Rozpiska cyklu ({plan.days ? plan.days.length : 0} pozycji)
            </Text>
            <CustomButton
              variant="outline"
              size="sm"
              icon={<Ionicons name="add" size={16} color="#3B82F6" />}
              title="Dodaj do cyklu"
              onPress={() => setIsModalVisible(true)}
            />
          </View>

          {plan.days && plan.days.length > 0 ? (
            plan.days.map((day, idx) => (
              <PlanDayCard
                key={day.id || idx}
                workout={day as any}
                dayIndex={idx}
                onEdit={handleOpenEditModal}
                onConfigureProgression={handleOpenProgressionModal}
              />
            ))
          ) : (
            <View style={styles.emptyDaysCard}>
              <Ionicons name="calendar-outline" size={40} color="#6B7280" style={{ marginBottom: 8 }} />
              <Text style={styles.emptyDaysTitle}>Brak zaplanowanych dni</Text>
              <Text style={styles.emptyDaysSubtitle}>
                Dodaj dni treningowe oraz dni regeneracji, aby skompletować cykl.
              </Text>
              <CustomButton
                title="+ Dodaj dzień"
                onPress={() => setIsModalVisible(true)}
                style={{ marginTop: 14 }}
              />
            </View>
          )}
        </ScrollView>

        <AddDayModal
          visible={isModalVisible}
          dayNumber={(plan.days?.length || 0) + 1}
          onClose={() => setIsModalVisible(false)}
          onSave={handleAddDay}
          onCreateNewTemplate={() => {
            router.push('/workouts/templates/new' as any);
          }}
        />

        <EditDayModal
          visible={isEditModalVisible}
          workout={selectedWorkoutToEdit}
          planId={planId}
          onClose={() => {
            setIsEditModalVisible(false);
            setSelectedWorkoutToEdit(null);
          }}
          onSave={handleSaveDayEdit}
          onDelete={handleDeleteDay}
          onOpenTemplateEditor={handleOpenTemplateEditor}
          onCreateTemplateFromDay={handleCreateTemplateFromDay}
        />

        <ProgressionModal
          visible={isProgressionModalVisible}
          exerciseName={progressionExercise?.exercise?.name || 'Ćwiczenie'}
          progression={progressionExercise?.progression}
          onClose={() => {
            setIsProgressionModalVisible(false);
            setProgressionExercise(null);
          }}
          onSave={handleSaveProgression}
          onDelete={progressionExercise?.progression ? handleDeleteProgression : undefined}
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
    padding: 20,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: { padding: 4, marginRight: 8 },
  headerTitle: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  deleteButton: {
    padding: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  infoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeInfoCard: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  planTitle: {
    color: '#F9FAFB',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  planDescription: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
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
  emptyDaysCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  emptyDaysTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptyDaysSubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    textAlign: 'center',
  },
});
