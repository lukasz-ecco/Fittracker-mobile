import { useState, useCallback, useEffect } from 'react';
import { PlanDayInput } from '../types/trainingPlan';

export interface PlanDraft {
  name: string;
  description: string;
  isActive: boolean;
  cycleDays: number;
  selectedTraineeId: number | null;
  days: PlanDayInput[];
}

let globalDraft: PlanDraft = {
  name: '',
  description: '',
  isActive: true,
  cycleDays: 7,
  selectedTraineeId: null,
  days: [],
};

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function usePlanDraft() {
  const [draft, setDraftState] = useState<PlanDraft>(globalDraft);

  useEffect(() => {
    const listener = () => {
      setDraftState({ ...globalDraft });
    };
    listeners.add(listener);
    setDraftState({ ...globalDraft });
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const saveDraft = useCallback((newDraft: Partial<PlanDraft>) => {
    globalDraft = { ...globalDraft, ...newDraft };
    notify();
  }, []);

  const addDayToDraft = useCallback((day: PlanDayInput) => {
    globalDraft = {
      ...globalDraft,
      days: [...globalDraft.days, day],
    };
    notify();
  }, []);

  const removeDayItemFromDraft = useCallback((itemIndex: number) => {
    globalDraft = {
      ...globalDraft,
      days: globalDraft.days.filter((_, idx) => idx !== itemIndex),
    };
    notify();
  }, []);

  const markDayFullRest = useCallback((dayNumber: number) => {
    // Usuń dotychczasowe wpisy dla tego dnia i wstaw jeden pełny rest day
    const filtered = globalDraft.days.filter((d) => d.dayNumber !== dayNumber);
    const fullRestItem: PlanDayInput = {
      name: `Dzień ${dayNumber} - Odpoczynek`,
      dayNumber,
      isRestDay: true,
      activityType: 'FULL_REST',
    };

    globalDraft = {
      ...globalDraft,
      days: [...filtered, fullRestItem],
    };
    notify();
  }, []);

  const setCycleDays = useCallback((cycleDays: number) => {
    globalDraft = {
      ...globalDraft,
      cycleDays,
      // Filtrujemy wpisy przekraczające nową liczbę dni
      days: globalDraft.days.filter((d) => (d.dayNumber ?? 1) <= cycleDays),
    };
    notify();
  }, []);

  const clearDraft = useCallback(() => {
    globalDraft = {
      name: '',
      description: '',
      isActive: true,
      cycleDays: 7,
      selectedTraineeId: null,
      days: [],
    };
    notify();
  }, []);

  return {
    draft,
    saveDraft,
    addDayToDraft,
    removeDayItemFromDraft,
    markDayFullRest,
    setCycleDays,
    clearDraft,
  };
}
