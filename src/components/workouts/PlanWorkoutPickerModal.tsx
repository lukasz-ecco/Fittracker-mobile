import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../ui/Badge';
import { CustomButton } from '../ui/CustomButton';
import { FullWorkout } from '../../types/workout';

interface Props {
  visible: boolean;
  planName: string;
  workouts: FullWorkout[];
  onClose: () => void;
  onStartWorkout: (workoutId: number) => void;
  onLoadToDraft?: (workout: FullWorkout) => void;
  isStarting?: boolean;
}

export default function PlanWorkoutPickerModal({
  visible,
  planName,
  workouts,
  onClose,
  onStartWorkout,
  onLoadToDraft,
  isStarting,
}: Props) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Wybierz dzień z planu</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {planName}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Lista dni */}
          <ScrollView contentContainerStyle={styles.listContent}>
            {workouts.map((w, idx) => {
              const dayNum = w.dayNumber || idx + 1;
              const exCount = w.workoutExercises?.length || 0;

              return (
                <View key={w.id || idx} style={styles.workoutItem}>
                  <View style={styles.itemHeader}>
                    <View style={styles.dayBadgeCircle}>
                      <Text style={styles.dayBadgeText}>{dayNum}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.workoutName}>{w.name}</Text>
                      <Text style={styles.workoutMeta}>
                        {exCount} {exCount === 1 ? 'ćwiczenie' : exCount < 5 ? 'ćwiczenia' : 'ćwiczeń'}
                      </Text>
                    </View>
                    <Badge variant="info" size="sm" label={`Dzień ${dayNum}`} />
                  </View>

                  {/* Ćwiczenia w podglądzie */}
                  {w.workoutExercises && w.workoutExercises.length > 0 && (
                    <View style={styles.exercisePreview}>
                      <Text style={styles.exerciseListText} numberOfLines={2}>
                        {w.workoutExercises.map((we) => we.exercise.name).join(' • ')}
                      </Text>
                    </View>
                  )}

                  {/* Akcje */}
                  <View style={styles.actionsRow}>
                    <CustomButton
                      title="Rozpocznij"
                      icon={<Ionicons name="play" size={15} color="#FFFFFF" />}
                      size="sm"
                      variant="primary"
                      isLoading={isStarting}
                      onPress={() => {
                        onClose();
                        onStartWorkout(w.id);
                      }}
                      style={{ flex: 1 }}
                    />
                    {onLoadToDraft && (
                      <CustomButton
                        title="Wczytaj"
                        icon={<Ionicons name="create-outline" size={15} color="#60A5FA" />}
                        size="sm"
                        variant="outline"
                        onPress={() => {
                          onClose();
                          onLoadToDraft(w);
                        }}
                        style={{ marginLeft: 8 }}
                      />
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '82%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  subtitle: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  workoutItem: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayBadgeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  dayBadgeText: {
    color: '#60A5FA',
    fontSize: 14,
    fontWeight: '700',
  },
  workoutName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F9FAFB',
  },
  workoutMeta: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 1,
  },
  exercisePreview: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  exerciseListText: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
});
