import { useState, useCallback, useEffect } from 'react';
import { PlanDayInput } from '../types/trainingPlan';

export interface PlanDraft {
  name: string;
  description: string;
  isActive: boolean;
  selectedTraineeId: number | null;
  days: PlanDayInput[];
}

let globalDraft: PlanDraft = {
  name: '',
  description: '',
  isActive: true,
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
    const dayNumber = day.dayNumber ?? (globalDraft.days.length + 1);
    const existingIndex = globalDraft.days.findIndex((d) => d.dayNumber === dayNumber);
    let updatedDays: PlanDayInput[];

    if (existingIndex >= 0) {
      updatedDays = [...globalDraft.days];
      updatedDays[existingIndex] = { ...day, dayNumber };
    } else {
      updatedDays = [...globalDraft.days, { ...day, dayNumber }];
    }

    globalDraft = {
      ...globalDraft,
      days: updatedDays,
    };
    notify();
  }, []);

  const clearDraft = useCallback(() => {
    globalDraft = {
      name: '',
      description: '',
      isActive: true,
      selectedTraineeId: null,
      days: [],
    };
    notify();
  }, []);

  return {
    draft,
    saveDraft,
    addDayToDraft,
    clearDraft,
  };
}
