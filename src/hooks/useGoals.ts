import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import apiClient from '../api/client';
import { TrainingGoal, GoalType } from '../types/goal';

export function useGoals() {
  const [goals, setGoals] = useState<TrainingGoal[]>([]);
  const [goalTypes, setGoalTypes] = useState<GoalType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<number | null>(null);

  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const fetchGoalsAndTypes = async () => {
    setIsLoading(true);
    try {
      const [goalsRes, typesRes] = await Promise.all([
        apiClient.get('/training-goals'),
        apiClient.get('/goal_types')
      ]);
      const gData = goalsRes.data['hydra:member'] || goalsRes.data;
      setGoals(Array.isArray(gData) ? gData : []);
      const tData = typesRes.data['hydra:member'] || typesRes.data;
      setGoalTypes(Array.isArray(tData) ? tData : []);
    } catch (error) {
      console.error('Błąd pobierania celów:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoalsAndTypes();
  }, []);

  const executeDeleteGoal = async () => {
    if (!goalToDelete) return;
    try {
      await apiClient.delete(`/training-goals/${goalToDelete}`);
      setSnackbarMessage('Cel został usunięty!');
      setShowSnackbar(true);
      fetchGoalsAndTypes();
    } catch (error) {
      console.error(error);
      Alert.alert('Błąd', 'Nie udało się usunąć celu.');
    } finally {
      setGoalToDelete(null);
    }
  };

  const saveGoal = async (payload: { goalTypeId: number, fitnessLevel: number, notes: string | null }, editingId: number | null) => {
    setIsSubmitting(true);
    try {
      if (editingId) {
        await apiClient.put(`/training-goals/${editingId}`, payload);
        setSnackbarMessage('Cel treningowy został zaktualizowany!');
      } else {
        await apiClient.post('/training-goals', payload);
        setSnackbarMessage('Cel treningowy został dodany!');
      }

      setShowSnackbar(true);
      fetchGoalsAndTypes();
      return true;
    } catch (error) {
      console.error(error);
      Alert.alert('Błąd', 'Nie udało się zapisać celu.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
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
  };
}
