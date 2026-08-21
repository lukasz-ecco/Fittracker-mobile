import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Snackbar } from '../../../components/ui/Snackbar';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { Ionicons } from '@expo/vector-icons';
import { useGoals } from '../../../hooks/useGoals';
import GoalCard from '../../../components/goals/GoalCard';
import GoalFormModal from '../../../components/goals/GoalFormModal';
import { TrainingGoal } from '../../../types/goal';

export default function GoalsScreen() {
  const {
    goals,
    goalTypes,
    isLoading,
    isSubmitting,
    goalToDelete,
    setGoalToDelete,
    showSnackbar,
    setShowSnackbar,
    snackbarMessage,
    executeDeleteGoal,
    saveGoal
  } = useGoals();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<TrainingGoal | null>(null);

  const handleOpenAddModal = () => {
    setEditingGoal(null);
    setIsModalVisible(true);
  };

  const handleOpenEditModal = (goal: TrainingGoal) => {
    setEditingGoal(goal);
    setIsModalVisible(true);
  };

  if (isLoading && goals.length === 0) {
    return (
      <GradientBackground>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {goals.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="flag-outline" size={64} color="#4B5563" />
              <Text style={styles.emptyText}>Brak zdefiniowanych celów.</Text>
              <Text style={styles.emptySubText}>Dodaj swój pierwszy cel treningowy, abyśmy mogli dopasować dla Ciebie ćwiczenia.</Text>
            </View>
          ) : (
            goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onEdit={handleOpenEditModal}
                onDelete={setGoalToDelete}
              />
            ))
          )}

          <CustomButton
            title="Dodaj nowy cel"
            onPress={handleOpenAddModal}
            style={styles.addButton}
            icon={<Ionicons name="add" size={20} color="#FFF" />}
          />
        </ScrollView>
      </View>

      <GoalFormModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        goalTypes={goalTypes}
        goals={goals}
        editingGoal={editingGoal}
        onSave={saveGoal}
        isSubmitting={isSubmitting}
      />

      <ConfirmModal
        visible={goalToDelete !== null}
        title="Usuń cel"
        message="Czy na pewno chcesz usunąć ten cel treningowy? Ta akcja jest nieodwracalna."
        confirmText="Usuń"
        isDestructive={true}
        onCancel={() => setGoalToDelete(null)}
        onConfirm={executeDeleteGoal}
      />

      <Snackbar
        visible={showSnackbar}
        message={snackbarMessage}
        onHide={() => setShowSnackbar(false)}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  emptyText: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  addButton: {
    marginTop: 12,
  },
});
