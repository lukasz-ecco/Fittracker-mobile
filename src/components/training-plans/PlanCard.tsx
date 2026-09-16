import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import { TrainingPlan } from '../../types/trainingPlan';

interface Props {
  plan: TrainingPlan;
  onPress: () => void;
  onActivate?: () => void;
  onDelete?: () => void;
}

export default function PlanCard({ plan, onPress, onActivate, onDelete }: Props) {
  const daysCount = plan.cycleDays || (plan.workouts ? new Set(plan.workouts.map((w) => w.dayNumber)).size : 0);
  const isCreatedByTrainer = plan.creator && plan.creator.id !== plan.user?.id;
  const trainerName = isCreatedByTrainer
    ? `${plan.creator?.name || ''} ${plan.creator?.surrname || ''}`.trim() || plan.creator?.email
    : null;

  return (
    <Card style={[styles.card, plan.isActive && styles.activeCard]}>
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        <View style={styles.headerRow}>
          <View style={styles.titleArea}>
            <Text style={styles.planName}>{plan.name}</Text>
            {plan.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {plan.description}
              </Text>
            ) : null}
          </View>
          {plan.isActive ? (
            <Badge
              variant="success"
              size="sm"
              icon={<Ionicons name="checkmark-circle" size={13} color="#10B981" />}
              label="Aktywny"
            />
          ) : onActivate ? (
            <CustomButton
              variant="outline"
              size="sm"
              title="Aktywuj"
              onPress={(e) => {
                e.stopPropagation?.();
                onActivate();
              }}
            />
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={16} color="#9CA3AF" />
            <Text style={styles.metaText}>
              {daysCount} {daysCount === 1 ? 'dzień' : 'dni'} w cyklu
            </Text>
          </View>

          {trainerName && (
            <View style={styles.metaItem}>
              <Ionicons name="person-circle-outline" size={16} color="#60A5FA" />
              <Text style={styles.trainerText}>Od: {trainerName}</Text>
            </View>
          )}

          {onDelete && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={(e) => {
                e.stopPropagation?.();
                onDelete();
              }}
            >
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeCard: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  planName: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  trainerText: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '500',
  },
  deleteButton: {
    marginLeft: 'auto',
    padding: 4,
  },
});
