import React, { useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { WeightLogEntry } from '../../types/dashboard';

interface WeightChartProps {
  history: WeightLogEntry[];
  weightChange: number;
}

export const WeightChart: React.FC<WeightChartProps> = ({ history, weightChange }) => {
  const [containerWidth, setContainerWidth] = useState<number>(320);

  if (!history || history.length < 2) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Dodaj co najmniej 2 pomiary, aby zobaczyć wykres trendu wagi w czasie.
        </Text>
      </View>
    );
  }

  // Ostatnie max 7 punktów, aby wykres liniowy był przejrzysty na ekranie smartfona
  const visiblePoints = history.slice(-7);
  const weights = visiblePoints.map((p) => p.weight);
  const rawMin = Math.min(...weights);
  const rawMax = Math.max(...weights);
  
  // Zapewniamy bufor od góry i dołu, żeby linia nie dotykała krawędzi
  const diff = rawMax - rawMin;
  const paddingBuffer = diff === 0 ? 1 : diff * 0.15;
  const minWeight = rawMin - paddingBuffer;
  const maxWeight = rawMax + paddingBuffer;
  const range = maxWeight - minWeight === 0 ? 1 : maxWeight - minWeight;

  const chartHeight = 140;
  const paddingTop = 32;
  const paddingBottom = 28;
  const paddingHorizontal = 26;

  const drawWidth = Math.max(containerWidth - paddingHorizontal * 2, 100);
  const drawHeight = chartHeight - paddingTop - paddingBottom;
  const numPoints = visiblePoints.length;

  // Obliczenie współrzędnych (x, y) dla każdego punktu
  const coords = visiblePoints.map((point, idx) => {
    const x = paddingHorizontal + (numPoints === 1 ? drawWidth / 2 : (idx / (numPoints - 1)) * drawWidth);
    const normalized = (point.weight - minWeight) / range;
    const y = paddingTop + (1 - normalized) * drawHeight;

    let dateFormatted = point.date;
    try {
      const parts = point.date.split('-');
      if (parts.length === 3) {
        dateFormatted = `${parts[2]}.${parts[1]}`;
      }
    } catch (e) {}

    return {
      id: point.id || idx,
      weight: point.weight,
      dateFormatted,
      x,
      y,
      isLast: idx === numPoints - 1,
    };
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    if (width > 50 && width !== containerWidth) {
      setContainerWidth(width);
    }
  };

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <View style={styles.chartHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.chartTitle}>Trend wagi (wykres liniowy)</Text>
          <Text style={styles.chartSubtitle}>Ostatnie {visiblePoints.length} pomiarów</Text>
        </View>
        <Text
          style={[
            styles.trendBadge,
            weightChange < 0 ? styles.trendDown : (weightChange > 0 ? styles.trendUp : styles.trendNeutral),
          ]}
        >
          {weightChange > 0 ? `+${weightChange} kg` : `${weightChange} kg`}
        </Text>
      </View>

      <View style={[styles.chartWrapper, { height: chartHeight }]}>
        {/* Poziome siatki pomocnicze (Grid lines) */}
        <View style={[styles.gridLine, { top: paddingTop }]} />
        <View style={[styles.gridLine, { top: paddingTop + drawHeight / 2 }]} />
        <View style={[styles.gridLine, { top: paddingTop + drawHeight }]} />

        {/* Odcinki linii łączące kolejne punkty (Line Segments) */}
        {coords.map((p1, idx) => {
          if (idx === coords.length - 1) return null;
          const p2 = coords[idx + 1];

          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

          const centerX = (p1.x + p2.x) / 2;
          const centerY = (p1.y + p2.y) / 2;

          return (
            <View
              key={`line-${idx}`}
              style={{
                position: 'absolute',
                left: centerX - length / 2,
                top: centerY - 1.5,
                width: length,
                height: 3,
                backgroundColor: '#10B981',
                borderRadius: 2,
                transform: [{ rotate: `${angle}deg` }],
              }}
            />
          );
        })}

        {/* Pionowe linie prowadzące do osi oraz punkty pomiarowe z etykietami */}
        {coords.map((pt) => (
          <React.Fragment key={`point-${pt.id}`}>
            {/* Pionowa linia zrzutowa w dół */}
            <View
              style={[
                styles.dropLine,
                {
                  left: pt.x - 0.5,
                  top: pt.y,
                  height: chartHeight - pt.y - 18,
                  opacity: pt.isLast ? 0.35 : 0.12,
                },
              ]}
            />

            {/* Etykieta wagi nad punktem */}
            <View
              style={[
                styles.valueLabelContainer,
                {
                  left: pt.x - 24,
                  top: pt.y - 24,
                },
              ]}
            >
              <Text
                style={[
                  styles.valueLabelText,
                  pt.isLast && styles.valueLabelTextActive,
                ]}
              >
                {pt.weight}
              </Text>
            </View>

            {/* Pulsujący pierścień / Halo wokół ostatniego punktu */}
            {pt.isLast && (
              <View
                style={[
                  styles.activePointHalo,
                  {
                    left: pt.x - 12,
                    top: pt.y - 12,
                  },
                ]}
              />
            )}

            {/* Kropka punktu pomiarowego */}
            <View
              style={[
                styles.pointDot,
                pt.isLast ? styles.pointDotActive : styles.pointDotNormal,
                {
                  left: pt.x - (pt.isLast ? 6 : 5),
                  top: pt.y - (pt.isLast ? 6 : 5),
                },
              ]}
            />

            {/* Data pod punktem */}
            <View
              style={[
                styles.dateLabelContainer,
                {
                  left: pt.x - 20,
                  bottom: 2,
                },
              ]}
            >
              <Text
                style={[
                  styles.dateLabelText,
                  pt.isLast && styles.dateLabelTextActive,
                ]}
              >
                {pt.dateFormatted}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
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
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  headerLeft: {
    flex: 1,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E5E7EB',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  trendBadge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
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
  chartWrapper: {
    position: 'relative',
    width: '100%',
    marginTop: 4,
  },
  gridLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  dropLine: {
    position: 'absolute',
    width: 1,
    backgroundColor: '#10B981',
  },
  valueLabelContainer: {
    position: 'absolute',
    width: 48,
    alignItems: 'center',
  },
  valueLabelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  valueLabelTextActive: {
    fontSize: 12,
    fontWeight: '800',
    color: '#34D399',
  },
  activePointHalo: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
  },
  pointDot: {
    position: 'absolute',
  },
  pointDotNormal: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#111827',
    borderWidth: 2,
    borderColor: '#10B981',
  },
  pointDotActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34D399',
    borderWidth: 2.5,
    borderColor: '#064E3B',
  },
  dateLabelContainer: {
    position: 'absolute',
    width: 40,
    alignItems: 'center',
  },
  dateLabelText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  dateLabelTextActive: {
    color: '#E5E7EB',
    fontWeight: '700',
  },
});
