import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';
import { useWorkouts } from '../../hooks/useWorkouts';
import { Workout } from '../../types/workout';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (workout: Workout) => void;
}

export default function WorkoutHistoryPickerModal({ visible, onClose, onSelect }: Props) {
  const { workouts, isLoading } = useWorkouts('COMPLETED');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Wybierz z historii treningów</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Wybierz jeden ze swoich odbytych treningów, aby przekształcić go w stały szablon.
          </Text>

          {isLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#3B82F6" />
            </View>
          ) : !workouts || workouts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="barbell-outline" size={40} color="#4B5563" style={{ marginBottom: 8 }} />
              <Text style={styles.emptyText}>Brak historii treningów do wybrania.</Text>
            </View>
          ) : (
            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {workouts.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  style={styles.workoutItem}
                  onPress={() => {
                    onSelect(w);
                    onClose();
                  }}
                >
                  <View style={styles.itemIcon}>
                    <Ionicons
                      name={w.status === 'COMPLETED' ? 'checkmark-circle' : 'barbell'}
                      size={20}
                      color={w.status === 'COMPLETED' ? '#10B981' : '#3B82F6'}
                    />
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {w.name}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {w.date ? new Date(w.date).toLocaleDateString('pl-PL') : 'Brak daty'}
                      {w.duration ? ` • ${w.duration} min` : ''}
                      {w.volume !== null && w.volume !== undefined ? ` • ${w.volume} kg` : ''}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#6B7280" />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 10,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  closeBtn: {
    padding: 4,
  },
  loaderContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 20,
    marginTop: 6,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  itemIcon: {
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '600',
  },
  itemMeta: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
});
