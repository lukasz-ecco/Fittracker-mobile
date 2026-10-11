import { useState, useEffect, useMemo } from 'react';
import { Alert } from 'react-native';
import apiClient from '../api/client';
import { Measurement, BodyPart } from '../types/measurement';

const ANATOMICAL_ORDER = [
  'szyja',
  'klatka piersiowa',
  'ramiona',
  'przedramiona',
  'talia',
  'biodra',
  'uda',
  'łydki',
];

export const getBodyPartOrder = (bp: BodyPart): number => {
  if (typeof bp.sortOrder === 'number' && bp.sortOrder < 900) {
    return bp.sortOrder;
  }
  const idx = ANATOMICAL_ORDER.indexOf(bp.name.toLowerCase().trim());
  return idx !== -1 ? (idx + 1) * 10 : 100;
};

export function useMeasurements() {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [bodyParts, setBodyParts] = useState<BodyPart[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [measurementToDelete, setMeasurementToDelete] = useState<number | null>(null);
  
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [measRes, bpRes] = await Promise.all([
        apiClient.get('/measurements'),
        apiClient.get('/body_parts')
      ]);
      const mData = measRes.data['hydra:member'] || measRes.data;
      setMeasurements(Array.isArray(mData) ? mData : []);
      const bpData = bpRes.data['hydra:member'] || bpRes.data;
      const rawParts: BodyPart[] = Array.isArray(bpData) ? bpData : [];
      const cleanedParts = rawParts
        .filter((bp: BodyPart) => bp.isMeasurable !== false && !bp.name.toLowerCase().includes('cardio') && !bp.name.toLowerCase().includes('plecy'))
        .sort((a: BodyPart, b: BodyPart) => getBodyPartOrder(a) - getBodyPartOrder(b));
      setBodyParts(cleanedParts);
    } catch (error) {
      console.error('Błąd pobierania danych:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const groupedMeasurements = useMemo(() => {
    const groups: Record<number, { bodyPart: BodyPart, measurements: Measurement[] }> = {};
    if (!Array.isArray(measurements)) return [];
    
    measurements.forEach(m => {
      if (!groups[m.bodyPart.id]) {
        groups[m.bodyPart.id] = { bodyPart: m.bodyPart, measurements: [] };
      }
      groups[m.bodyPart.id].measurements.push(m);
    });
    
    return Object.values(groups).sort(
      (a, b) => getBodyPartOrder(a.bodyPart) - getBodyPartOrder(b.bodyPart)
    );
  }, [measurements]);

  const executeDelete = async () => {
    if (!measurementToDelete) return;
    
    try {
      await apiClient.delete(`/measurements/${measurementToDelete}`);
      setSnackbarMessage('Pomiar został usunięty.');
      setShowSnackbar(true);
      fetchData();
    } catch (error) {
      console.error('Delete error', error);
      Alert.alert('Błąd', 'Nie udało się usunąć pomiaru.');
    } finally {
      setMeasurementToDelete(null);
    }
  };

  const saveMeasurement = async (payload: { bodyPartId: number, size: number, date: string }, editingId: number | null) => {
    setIsSubmitting(true);
    try {
      if (editingId) {
        await apiClient.put(`/measurements/${editingId}`, payload);
        setSnackbarMessage('Pomiar został zaktualizowany!');
      } else {
        await apiClient.post('/measurements', payload);
        setSnackbarMessage('Pomiar został dodany!');
      }
      
      setShowSnackbar(true);
      fetchData();
      return true;
    } catch (error: any) {
      console.error(error);
      const data = error.response?.data;
      let msg = 'Wystąpił problem z zapisem pomiaru.';
      if (data?.error) {
        msg = data.error;
      } else if (data?.errors) {
        msg = Object.values(data.errors).join('\n');
      }
      Alert.alert('Błąd', msg);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    measurements,
    bodyParts,
    isLoading,
    isSubmitting,
    measurementToDelete,
    setMeasurementToDelete,
    showSnackbar,
    setShowSnackbar,
    snackbarMessage,
    groupedMeasurements,
    executeDelete,
    saveMeasurement
  };
}

export function isMeasurementEditable(dateStr: string) {
  const measDate = new Date(dateStr);
  const today = new Date();
  measDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffTime = today.getTime() - measDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return diffDays <= 6;
}
