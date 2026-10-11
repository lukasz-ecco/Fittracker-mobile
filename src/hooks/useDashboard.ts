import { useState, useEffect, useCallback, useRef } from 'react';
import apiClient from '../api/client';
import { DashboardSummaryResponse, WeightLogEntry } from '../types/dashboard';
import { useAuth } from '../context/AuthContext';
import { Platform } from 'react-native';

let SafePedometer: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const sensors = require('expo-sensors');
  if (sensors && sensors.Pedometer) {
    SafePedometer = sensors.Pedometer;
  }
} catch (e) {
  // Moduł natywny nie został jeszcze skompilowany w obecnym buildzie APK
}

const DEFAULT_DAILY_STEPS_GOAL = 10000;

export function useDashboard() {
  const { user, updateUser } = useAuth();
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stan kroków z telefonu
  const [steps, setSteps] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(DEFAULT_DAILY_STEPS_GOAL);
  const [isPedometerAvailable, setIsPedometerAvailable] = useState(false);
  const [hasStepPermission, setHasStepPermission] = useState(false);
  const [isTrackingLive, setIsTrackingLive] = useState(false);
  const pedometerSubscription = useRef<any>(null);

  // Pobranie danych dashboardu z backendu
  const fetchDashboardData = useCallback(async (showLoadingSpinner = true) => {
    if (showLoadingSpinner) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const response = await apiClient.get<DashboardSummaryResponse>('/dashboard/summary');
      setData(response.data);

      // Synchronizacja wagi w profilu
      if (response.data.weightSummary.currentWeight && user && user.weight !== response.data.weightSummary.currentWeight) {
        updateUser({ ...user, weight: Math.round(response.data.weightSummary.currentWeight) });
      }
    } catch (err: any) {
      console.error('Error fetching dashboard summary:', err);
      setError(err.response?.data?.error || err.message || 'Nie udało się pobrać danych dashboardu.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user, updateUser]);

  // Inicjalizacja kroków z czujnika telefonu (Pedometer)
  const initPedometer = useCallback(async () => {
    if (!SafePedometer) {
      setIsPedometerAvailable(false);
      return;
    }

    try {
      const isAvailable = await SafePedometer.isAvailableAsync();
      setIsPedometerAvailable(Boolean(isAvailable));

      if (!isAvailable) {
        return;
      }

      const perm = await SafePedometer.requestPermissionsAsync();
      const granted = perm.granted || perm.status === 'granted';
      setHasStepPermission(granted);

      if (granted) {
        // Pobieramy kroki od początku dzisiejszego dnia (00:00:00)
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const now = new Date();

        try {
          const result = await SafePedometer.getStepCountAsync(startOfDay, now);
          if (result && typeof result.steps === 'number') {
            setSteps(result.steps);
          }
        } catch (stepErr) {
          console.warn('Pedometer getStepCountAsync error:', stepErr);
        }

        // Subskrypcja na żywo
        try {
          if (pedometerSubscription.current) {
            pedometerSubscription.current.remove();
          }

          let initialLiveSteps = 0;
          pedometerSubscription.current = SafePedometer.watchStepCount((liveResult: any) => {
            setIsTrackingLive(true);
            setSteps((prev) => prev + (liveResult.steps - initialLiveSteps));
            initialLiveSteps = liveResult.steps;
          });
        } catch (subErr) {
          console.warn('Pedometer watchStepCount error:', subErr);
        }
      }
    } catch (e) {
      console.warn('Pedometer initialization error:', e);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(true);
    initPedometer();

    return () => {
      if (pedometerSubscription.current) {
        pedometerSubscription.current.remove();
      }
    };
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchDashboardData(false);
    initPedometer();
  }, [fetchDashboardData, initPedometer]);

  // Dodanie lub aktualizacja pomiaru wagi
  const recordWeight = useCallback(async (
    weight: number,
    date?: string,
    notes?: string,
    editId?: number | null
  ): Promise<boolean> => {
    try {
      let response;
      if (editId) {
        response = await apiClient.put<WeightLogEntry>(`/weight-logs/${editId}`, {
          weight,
          notes,
        });
      } else {
        response = await apiClient.post<WeightLogEntry>('/weight-logs', {
          weight,
          date: date || new Date().toISOString().split('T')[0],
          notes,
          allowUpdate: true,
        });
      }

      if (response.status === 201 || response.status === 200) {
        // Aktualizacja lokalnego stanu
        if (user) {
          updateUser({ ...user, weight: Math.round(weight) });
        }
        await fetchDashboardData(false);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error saving weight:', err);
      return false;
    }
  }, [fetchDashboardData, updateUser, user]);

  // Szacunki
  const caloriesBurned = Math.round(steps * 0.04);
  const distanceKm = Number(((steps * 0.75) / 1000).toFixed(2));

  const setManualSteps = useCallback((count: number) => {
    setSteps(Math.max(0, count));
  }, []);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    onRefresh,
    recordWeight,
    steps,
    setManualSteps,
    dailyGoal,
    caloriesBurned,
    distanceKm,
    isPedometerAvailable,
    hasStepPermission,
    isTrackingLive,
    requestPedometerPermission: initPedometer,
  };
}
