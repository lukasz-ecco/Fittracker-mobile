import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../hooks/useDashboard';
import { TodayPlanCard } from '../../components/dashboard/TodayPlanCard';
import { TodayCompletedCard } from '../../components/dashboard/TodayCompletedCard';
import { StepsTrackerCard } from '../../components/dashboard/StepsTrackerCard';
import { WeightTrackerCard } from '../../components/dashboard/WeightTrackerCard';
import { useRouter } from 'expo-router';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    data,
    isLoading,
    isRefreshing,
    error,
    onRefresh,
    recordWeight,
    steps,
    dailyGoal,
    caloriesBurned,
    distanceKm,
    isPedometerAvailable,
    hasStepPermission,
    isTrackingLive,
    requestPedometerPermission,
  } = useDashboard();

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={['#3B82F6']}
            />
          }
        >
          {/* Górny pasek powitania */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Witaj ponownie,</Text>
              <Text style={styles.name}>
                {user?.name ? `${user.name} ${user.surrname || ''}`.trim() : 'Użytkowniku'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => router.push('/profile')}
            >
              <Ionicons name="person-circle-outline" size={32} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Obsługa błędu */}
          {error && (
            <Card style={styles.errorCard} blurIntensity={20}>
              <View style={styles.errorRow}>
                <Ionicons name="warning-outline" size={20} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
              <TouchableOpacity onPress={onRefresh} style={styles.retryBtn}>
                <Text style={styles.retryText}>Spróbuj ponownie</Text>
              </TouchableOpacity>
            </Card>
          )}

          {isLoading && !data ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={styles.loadingText}>Ładowanie Twojego dnia...</Text>
            </View>
          ) : (
            <>
              {/* 1. Plan na dzisiaj (aktywności, trening, rest day) */}
              <TodayPlanCard
                planData={data?.todayPlan || null}
                onRefresh={onRefresh}
              />

              {/* 2. Co dzisiaj zrobiono (ukończone sesje) */}
              <TodayCompletedCard
                completedData={data?.todayCompleted || null}
              />

              {/* 3. Kroki automatycznie z telefonu */}
              <StepsTrackerCard
                steps={steps}
                dailyGoal={dailyGoal}
                caloriesBurned={caloriesBurned}
                distanceKm={distanceKm}
                isPedometerAvailable={isPedometerAvailable}
                hasStepPermission={hasStepPermission}
                isTrackingLive={isTrackingLive}
                onRequestPermission={requestPedometerPermission}
              />

              {/* 4. Waga, parametry ciała i wykres trendu */}
              <WeightTrackerCard
                weightSummary={data?.weightSummary || null}
                onRecordWeight={recordWeight}
              />
            </>
          )}

          <View style={{ height: 110 }} />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: -0.3,
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  loaderContainer: {
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  errorCard: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 16,
    padding: 14,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 13,
  },
  retryBtn: {
    paddingVertical: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 8,
    alignItems: 'center',
  },
  retryText: {
    color: '#F87171',
    fontWeight: '700',
    fontSize: 13,
  },
});
