import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { PhoneStepsModal } from './PhoneStepsModal';

interface StepsTrackerCardProps {
  steps: number;
  dailyGoal: number;
  caloriesBurned: number;
  distanceKm: number;
  isPedometerAvailable: boolean;
  hasStepPermission: boolean;
  isTrackingLive: boolean;
  onRequestPermission: () => void;
}

export const StepsTrackerCard: React.FC<StepsTrackerCardProps> = ({
  steps,
  dailyGoal,
  caloriesBurned,
  distanceKm,
  isPedometerAvailable,
  hasStepPermission,
  isTrackingLive,
  onRequestPermission,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const progressPercent = Math.min(100, Math.round((steps / dailyGoal) * 100));

  return (
    <>
      <Card style={styles.card} blurIntensity={25}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="footsteps" size={22} color="#10B981" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Dzisiejsze Kroki</Text>
            <View style={styles.liveIndicatorRow}>
              {hasStepPermission ? (
                <>
                  <View style={styles.liveDot} />
                  <Text style={styles.subText}>
                    {isTrackingLive ? 'Śledzenie na żywo z telefonu' : 'Automatycznie z telefonu'}
                  </Text>
                </>
              ) : (
                <Text style={styles.subTextWarning}>Wymaga uprawnienia do czujnika</Text>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={styles.infoBtn}
            onPress={() => setIsModalVisible(true)}
          >
            <Ionicons name="information-circle-outline" size={22} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Licznik kroków i cel */}
        <View style={styles.stepsMainRow}>
          <Text style={styles.stepsValue}>{steps.toLocaleString('pl-PL')}</Text>
          <Text style={styles.stepsGoalText}>/ {dailyGoal.toLocaleString('pl-PL')} kroków</Text>
        </View>

        {/* Pasek postępu */}
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>

        <View style={styles.progressFooter}>
          <Text style={styles.progressPercentText}>{progressPercent}% celu</Text>
          {!hasStepPermission && (
            <TouchableOpacity onPress={onRequestPermission}>
              <Text style={styles.enableText}>Włącz kroki z telefonu</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Metryki dodatkowe: Kalorie i Dystans */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Ionicons name="flame-outline" size={16} color="#F59E0B" />
            <Text style={styles.metricText}>{caloriesBurned} kcal</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Ionicons name="navigate-outline" size={16} color="#3B82F6" />
            <Text style={styles.metricText}>{distanceKm} km</Text>
          </View>
        </View>
      </Card>

      <PhoneStepsModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onRequestPermission={onRequestPermission}
        isPedometerAvailable={isPedometerAvailable}
        hasStepPermission={hasStepPermission}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  liveIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  subText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  subTextWarning: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '500',
  },
  infoBtn: {
    padding: 6,
  },
  stepsMainRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 10,
    gap: 6,
  },
  stepsValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: -0.5,
  },
  stepsGoalText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 5,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  progressPercentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A7F3D0',
  },
  enableText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#60A5FA',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 8,
    paddingVertical: 10,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E5E7EB',
  },
  metricDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});
