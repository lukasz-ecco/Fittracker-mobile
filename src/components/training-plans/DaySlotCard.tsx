import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { CustomButton } from '../ui/CustomButton';
import { PlanDayInput, ACTIVITY_LABELS, ACTIVITY_ICONS, ActivityType } from '../../types/trainingPlan';

interface Props {
  dayNumber: number;
  items: PlanDayInput[];
  onAddWorkout: (dayNumber: number) => void;
  onAddActivity: (dayNumber: number) => void;
  onMarkFullRest: (dayNumber: number) => void;
  onRemoveItem: (itemIndex: number) => void;
  onEditItem?: (item: PlanDayInput, itemIndex: number) => void;
}

export function DaySlotCard({
  dayNumber,
  items,
  onAddWorkout,
  onAddActivity,
  onMarkFullRest,
  onRemoveItem,
  onEditItem,
}: Props) {
  const isFilled = items.length > 0;

  if (!isFilled) {
    return (
      <Card style={styles.emptyCard}>
        <View style={styles.emptyHeaderRow}>
          <View style={styles.dayBadge}>
            <Text style={styles.dayBadgeText}>Dzień {dayNumber}</Text>
          </View>
          <Badge variant="danger" size="sm" label="Wymaga uzupełnienia" />
        </View>

        <Text style={styles.emptyPrompt}>
          Zdefiniuj trening, lekką aktywność regeneracyjną lub oznacz jako dzień wolny:
        </Text>

        <View style={styles.actionButtonGroup}>
          <CustomButton
            variant="outline"
            size="sm"
            icon={<Ionicons name="barbell-outline" size={14} color="#3B82F6" />}
            title="Trening"
            onPress={() => onAddWorkout(dayNumber)}
          />
          <CustomButton
            variant="outline"
            size="sm"
            icon={<Ionicons name="walk-outline" size={14} color="#F59E0B" />}
            title="Aktywność"
            textStyle={{ color: '#F59E0B' }}
            style={{ borderColor: 'rgba(245, 158, 11, 0.4)' }}
            onPress={() => onAddActivity(dayNumber)}
          />
          <CustomButton
            variant="outline"
            size="sm"
            icon={<Ionicons name="bed-outline" size={14} color="#10B981" />}
            title="Rest Day"
            textStyle={{ color: '#10B981' }}
            style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}
            onPress={() => onMarkFullRest(dayNumber)}
          />
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.filledCard}>
      <View style={styles.filledHeaderRow}>
        <View style={styles.dayBadgeFilled}>
          <Text style={styles.dayBadgeText}>Dzień {dayNumber}</Text>
        </View>
        <Text style={styles.itemCountText}>
          {items.length === 1 ? '1 aktywność' : `${items.length} aktywności`}
        </Text>
      </View>

      <View style={styles.itemsList}>
        {items.map((item, idx) => {
          const actType = (item.activityType as ActivityType) || (item.isRestDay ? 'FULL_REST' : 'WORKOUT');
          const isWorkout = actType === 'WORKOUT';
          const isRest = actType === 'FULL_REST';
          const iconName = (ACTIVITY_ICONS[actType] || 'fitness') as any;

          return (
            <View key={idx} style={styles.itemRow}>
              <View
                style={[
                  styles.itemIconBox,
                  isWorkout
                    ? styles.workoutIconBox
                    : isRest
                    ? styles.restIconBox
                    : styles.activityIconBox,
                ]}
              >
                <Ionicons
                  name={iconName}
                  size={16}
                  color={isWorkout ? '#3B82F6' : isRest ? '#10B981' : '#F59E0B'}
                />
              </View>

              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name || ACTIVITY_LABELS[actType] || 'Aktywność'}
                </Text>
                <View style={styles.itemDetailsRow}>
                  <Badge
                    variant={isWorkout ? 'info' : isRest ? 'success' : 'warning'}
                    size="sm"
                    label={ACTIVITY_LABELS[actType] || 'Aktywność'}
                  />
                  {item.plannedDurationMinutes && (
                    <Text style={styles.itemMetaText}>
                      ⏱️ {item.plannedDurationMinutes} min
                    </Text>
                  )}
                  {item.plannedDistanceKm && (
                    <Text style={styles.itemMetaText}>
                      📏 {item.plannedDistanceKm} km
                    </Text>
                  )}
                </View>
                {item.notes && (
                  <Text style={styles.itemNotes} numberOfLines={1}>
                    {item.notes}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.deleteItemBtn}
                onPress={() => onRemoveItem(idx)}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* Przycisk dodania kolejnej aktywności do tego samego dnia */}
      <View style={styles.footerRow}>
        <TouchableOpacity
          style={styles.addMoreBtn}
          onPress={() => onAddActivity(dayNumber)}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle-outline" size={15} color="#60A5FA" />
          <Text style={styles.addMoreText}>+ Dodaj aktywność / trening w tym dniu</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  filledCard: {
    backgroundColor: 'rgba(31, 41, 55, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(75, 85, 99, 0.4)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  emptyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filledHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayBadge: {
    backgroundColor: '#374151',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dayBadgeFilled: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  itemCountText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyPrompt: {
    fontSize: 13,
    color: '#D1D5DB',
    marginBottom: 12,
  },
  actionButtonGroup: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  itemsList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.6)',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.5)',
  },
  itemIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  workoutIconBox: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  restIconBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  activityIconBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F9FAFB',
    marginBottom: 4,
  },
  itemDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemMetaText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  itemNotes: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontStyle: 'italic',
  },
  deleteItemBtn: {
    padding: 6,
    marginLeft: 6,
  },
  footerRow: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(75, 85, 99, 0.25)',
    paddingTop: 8,
    alignItems: 'center',
  },
  addMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  addMoreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#60A5FA',
  },
});
