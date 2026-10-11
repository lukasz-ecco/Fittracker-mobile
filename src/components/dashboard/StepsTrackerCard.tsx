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
  onSetManualSteps?: (count: number) => void;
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
  onSetManualSteps,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const progressPercent = Math.min(100, Math.round((steps / dailyGoal) * 100));

  const handleActionClick = () => {
    if (isPedometerAvailable && !hasStepPermission) {
      onRequestPermission();
    } else {
      setIsModalVisible(true);
    }
  };

  return (
    <>
      <Card style={styles.card} blurIntensity={25}>
        {/* Nagłówek */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="footsteps" size={22} color="#10B981" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Aktywność Dzienna</Text>
            <View style={styles.liveIndicatorRow}>
              {hasStepPermission && isPedometerAvailable ? (
                <>
                  <View style={styles.liveDot} />
                  <Text style={styles.subText}>
                    {isTrackingLive ? 'Krokomierz na żywo' : 'Synchronizacja z telefonu'}
                  </Text>
                </>
              ) : (
                <Text style={styles.subTextWarning}>
                  {!isPedometerAvailable ? 'Emulator PC (Tryb symulacji)' : 'Wymaga uprawnień czujnika'}
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.infoBtn}
            onPress={() => setIsModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="options-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Licznik kroków z celem */}
        <View style={styles.stepsDisplayBox}>
          <View style={styles.stepsValueWrap}>
            <Text style={styles.stepsValue}>{steps.toLocaleString('pl-PL')}</Text>
            <Text style={styles.stepsUnit}>kroków</Text>
          </View>
          <View style={styles.goalPill}>
            <Text style={styles.goalPillText}>Cel: {dailyGoal.toLocaleString('pl-PL')}</Text>
          </View>
        </View>

        {/* Pasek postępu z wskaźnikiem procentowym */}
        <View style={styles.progressSection}>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
          <View style={styles.progressInfoRow}>
            <Text style={styles.percentBadgeText}>{progressPercent}% celu</Text>
            {(!hasStepPermission || !isPedometerAvailable) && (
              <TouchableOpacity onPress={handleActionClick} activeOpacity={0.7}>
                <Text style={styles.actionPromptText}>
                  {!isPedometerAvailable ? 'Symuluj kroki' : 'Włącz czujnik'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Dwa estetyczne kafelki metryk: Kalorie i Dystans */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricIconCircleFlame}>
              <Ionicons name="flame" size={18} color="#F59E0B" />
            </View>
            <View style={styles.metricContent}>
              <Text style={styles.metricLabel}>Spalone kalorie</Text>
              <Text style={styles.metricNumber}>{caloriesBurned} <Text style={styles.metricUnit}>kcal</Text></Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricIconCircleRoute}>
              <Ionicons name="navigate" size={18} color="#3B82F6" />
            </View>
            <View style={styles.metricContent}>
              <Text style={styles.metricLabel}>Przebyty dystans</Text>
              <Text style={styles.metricNumber}>{distanceKm} <Text style={styles.metricUnit}>km</Text></Text>
            </View>
          </View>
        </View>
      </Card>

      <PhoneStepsModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onRequestPermission={onRequestPermission}
        onSetManualSteps={onSetManualSteps}
        currentSteps={steps}
        isPedometerAvailable={isPedometerAvailable}
        hasStepPermission={hasStepPermission}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.1,
  },
  liveIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  stepsDisplayBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  stepsValueWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  stepsValue: {
    fontSize: 34,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: -0.8,
  },
  stepsUnit: {
    fontSize: 15,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  goalPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  goalPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  progressSection: {
    marginBottom: 16,
  },
  progressBarTrack: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  progressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#34D399',
  },
  actionPromptText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#60A5FA',
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    gap: 10,
  },
  metricIconCircleFlame: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricIconCircleRoute: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricContent: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metricNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
});
