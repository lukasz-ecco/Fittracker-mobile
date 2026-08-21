import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Measurement, BodyPart } from '../../types/measurement';
import { isMeasurementEditable } from '../../hooks/useMeasurements';

interface Props {
  group: { bodyPart: BodyPart, measurements: Measurement[] };
  onEdit: (measurement: Measurement) => void;
  onDelete: (id: number) => void;
}

export default function MeasurementGroupCard({ group, onEdit, onDelete }: Props) {
  const latest = group.measurements[0]; // Assuming sorted DESC from backend
  const sizeKey = latest.size !== undefined ? 'size' : 'Size'; // Handle backend capitalization quirk if present
  
  return (
    <View style={styles.groupCard}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupTitle}>{group.bodyPart.name}</Text>
        <Text style={styles.latestSize}>{(latest as any)[sizeKey]} cm</Text>
      </View>
      
      <View style={styles.historyList}>
        {group.measurements.map((m, index) => {
          const mSize = m.size !== undefined ? m.size : (m as any).Size;
          const dateStr = new Date(m.date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
          const isLatest = index === 0;
          
          return (
            <View key={m.id} style={[styles.historyRow, isLatest && styles.historyRowLatest]}>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyDate, isLatest && styles.historyDateLatest]}>{dateStr}</Text>
                <Text style={[styles.historyValue, isLatest && styles.historyValueLatest]}>{mSize} cm</Text>
              </View>
              
              <View style={styles.actionButtons}>
                {isMeasurementEditable(m.date) && (
                  <TouchableOpacity onPress={() => onEdit(m)} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                    <Ionicons name="pencil-outline" size={18} color="#60A5FA" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => onDelete(m.id)} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  groupCard: {
    backgroundColor: 'rgba(31, 41, 55, 0.6)',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
    overflow: 'hidden',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  groupTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: 'bold',
  },
  latestSize: {
    color: '#10B981',
    fontSize: 18,
    fontWeight: 'bold',
  },
  historyList: {
    padding: 8,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  historyRowLatest: {
    backgroundColor: 'rgba(55, 65, 81, 0.5)',
  },
  historyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  historyDate: {
    color: '#9CA3AF',
    fontSize: 14,
    width: 60,
  },
  historyDateLatest: {
    color: '#F3F4F6',
    fontWeight: '600',
  },
  historyValue: {
    color: '#D1D5DB',
    fontSize: 16,
    marginLeft: 16,
  },
  historyValueLatest: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 16,
  },
});
