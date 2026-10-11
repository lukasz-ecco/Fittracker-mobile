import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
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
import apiClient from '../../api/client';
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
    setManualSteps,
    dailyGoal,
    caloriesBurned,
    distanceKm,
    isPedometerAvailable,
    hasStepPermission,
    isTrackingLive,
    requestPedometerPermission,
  } = useDashboard();

  const todayFormatted = React.useMemo(() => {
    const d = new Date();
    const days = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
    const months = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`.toUpperCase();
  }, []);

  const userInitials = React.useMemo(() => {
    if (!user?.name) return 'U';
    const first = user.name.charAt(0).toUpperCase();
    const last = user.surrname ? user.surrname.charAt(0).toUpperCase() : '';
    return `${first}${last}`;
  }, [user]);

  const avatarUrl = React.useMemo(() => {
    if (!user?.profilePicture) return null;
    if (user.profilePicture.startsWith('http')) return user.profilePicture;
    const base = apiClient.defaults.baseURL?.replace(/\/api\/?$/, '') || 'http://10.0.2.2:80';
    const clean = user.profilePicture.startsWith('/') ? user.profilePicture : `/${user.profilePicture}`;
    if (!clean.includes('/uploads/')) {
      return `${base}/uploads/avatars${clean}`;
    }
    return `${base}${clean}`;
  }, [user]);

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
              tintColor="#10B981"
              colors={['#10B981']}
            />
          }
        >
          {/* Górny pasek powitania */}
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.dateStamp}>{todayFormatted}</Text>
              <Text style={styles.greeting}>Witaj ponownie,</Text>
              <Text style={styles.name} numberOfLines={1}>
                {user?.name ? `${user.name} ${user.surrname || ''}`.trim() : 'Użytkowniku'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => router.push('/profile')}
              activeOpacity={0.8}
            >
              <View style={styles.avatarCircle}>
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>{userInitials}</Text>
                )}
              </View>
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
                onSetManualSteps={setManualSteps}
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
  headerTextWrap: {
    flex: 1,
    marginRight: 14,
  },
  dateStamp: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 1,
    marginBottom: 4,
  },
  greeting: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: -0.3,
  },
  profileBtn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#10B981',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 23,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#34D399',
    letterSpacing: 0.5,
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
