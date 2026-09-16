import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WeightLogEntry } from '../../types/dashboard';

interface WeightChartProps {
  history: WeightLogEntry[];
  weightChange: number;
}

export const WeightChart: React.FC<WeightChartProps> = ({ history, weightChange }) => {
  if (!history || history.length < 2) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Dodaj co najmniej 2 pomiary, aby zobaczyć wykres trendu wagi w czasie.
        </Text>
      </View>
    );
  }

  // Bierzemy ostatnie max 7-10 punktów, żeby zmieściły się czytelnie na ekranie telefonu
  const visiblePoints = history.slice(-8);
  const weights = visiblePoints.map((p) => p.weight);
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const range = maxWeight - minWeight === 0 ? 1 : maxWeight - minWeight;

  const chartHeight = 110;

  return (
    <View style={styles.container}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>Historia zmian (ostatnie wpisy)</Text>
        <Text
          style={[
            styles.trendBadge,
            weightChange < 0 ? styles.trendDown : (weightChange > 0 ? styles.trendUp : styles.trendNeutral),
          ]}
        >
          {weightChange > 0 ? `+${weightChange} kg` : `${weightChange} kg`}
        </Text>
      </View>

      <View style={[styles.chartArea, { height: chartHeight }]}>
        {visiblePoints.map((point, idx) => {
          // Normalizacja wysokości słupka od 25% do 95%
          const normalized = (point.weight - minWeight) / range;
          const barHeightPercent = Math.round(25 + normalized * 65);
          const isLast = idx === visiblePoints.length - 1;

          // Formatowanie daty: np. 15.09
          let dateFormatted = point.date;
          try {
            const parts = point.date.split('-');
            if (parts.length === 3) {
              dateFormatted = `${parts[2]}.${parts[1]}`;
            }
          } catch (e) {}

          return (
            <View key={point.id || idx} style={styles.barColumn}>
              <Text style={[styles.barValueText, isLast && styles.barValueTextActive]}>
                {point.weight}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${barHeightPercent}%` },
                    isLast ? styles.barFillActive : styles.barFillNormal,
                  ]}
                />
              </View>
              <Text style={[styles.barDateText, isLast && styles.barDateTextActive]}>
                {dateFormatted}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  emptyContainer: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  trendBadge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  trendDown: {
    color: '#34D399',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  trendUp: {
    color: '#F87171',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  trendNeutral: {
    color: '#9CA3AF',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValueText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9CA3AF',
    marginBottom: 4,
  },
  barValueTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  barTrack: {
    width: 14,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barFillNormal: {
    backgroundColor: '#4B5563',
  },
  barFillActive: {
    backgroundColor: '#10B981',
  },
  barDateText: {
    fontSize: 9,
    color: '#6B7280',
    marginTop: 6,
  },
  barDateTextActive: {
    color: '#E5E7EB',
    fontWeight: '600',
  },
});
