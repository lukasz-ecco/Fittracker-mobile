import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Card } from '../../components/ui/Card';
import { useApi } from '../../hooks/useApi';

interface UserProfile {
  id: number;
  email: string;
  name: string | null;
  surrname: string | null;
  age: number | null;
  weight: number | null;
  height: number | null;
}

export default function DashboardScreen() {
  const { data: user, isLoading, error, execute: fetchProfile } = useApi<UserProfile>('/me');

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Witaj ponownie,</Text>
              {isLoading ? (
                <View style={styles.loadingName}>
                  <ActivityIndicator size="small" color="#3B82F6" />
                </View>
              ) : (
                <Text style={styles.name}>{user?.name ? `${user.name} ${user.surrname || ''}` : 'Użytkowniku'}</Text>
              )}
            </View>
            <TouchableOpacity style={styles.notificationButton}>
              <Ionicons name="notifications-outline" size={24} color="#F9FAFB" />
              <View style={styles.notificationDot} />
            </TouchableOpacity>
          </View>

          {!!error ? (
            <Card blurIntensity={20} style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => fetchProfile()} style={styles.retryBtn}>
                <Text style={styles.retryText}>Spróbuj ponownie</Text>
              </TouchableOpacity>
            </Card>
          ) : null}

          <View style={styles.statsRow}>
            <Card style={styles.statCard} blurIntensity={25}>
              <Ionicons name="scale-outline" size={28} color="#10B981" />
              <Text style={styles.statLabel}>Waga</Text>
              <Text style={styles.statValue}>{user?.weight ? `${user.weight} kg` : '--'}</Text>
            </Card>
            <Card style={styles.statCard} blurIntensity={25}>
              <Ionicons name="body-outline" size={28} color="#8B5CF6" />
              <Text style={styles.statLabel}>Wzrost</Text>
              <Text style={styles.statValue}>{user?.height ? `${user.height} cm` : '--'}</Text>
            </Card>
          </View>

          <Card style={styles.mainActionCard} blurIntensity={30}>
            <View style={styles.mainActionHeader}>
              <Text style={styles.sectionTitle}>Dzisiejszy Cel</Text>
              <Ionicons name="flame" size={24} color="#EF4444" />
            </View>
            <Text style={styles.mainActionDesc}>Masz zaplanowany trening siłowy (FBW).</Text>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Zacznij Trening</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </Card>

          <Text style={styles.subTitle}>Ostatnie aktywności</Text>
          <Card style={styles.activityCard} blurIntensity={20}>
            <View style={styles.activityIcon}>
              <Ionicons name="barbell" size={20} color="#3B82F6" />
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityName}>Trening Klatka + Triceps</Text>
              <Text style={styles.activityDate}>Wczoraj, 18:30</Text>
            </View>
            <Text style={styles.activityScore}>+300 kcal</Text>
          </Card>

          <Card style={styles.activityCard} blurIntensity={20}>
            <View style={[styles.activityIcon, { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
              <Ionicons name="water" size={20} color="#10B981" />
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityName}>Pomiar wagi</Text>
              <Text style={styles.activityDate}>3 dni temu</Text>
            </View>
            <Text style={styles.activityScore}>75.2 kg</Text>
          </Card>

          <View style={{ height: 100 }} />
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
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#9CA3AF', // Gray 400
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F9FAFB', // Gray 50
  },
  loadingName: {
    height: 34,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444', // Red 500
  },
  errorCard: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 20,
  },
  errorText: {
    color: '#FCA5A5',
    marginBottom: 10,
  },
  retryBtn: {
    padding: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderRadius: 8,
    alignItems: 'center',
  },
  retryText: {
    color: '#F87171',
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 0.48,
    alignItems: 'center',
    paddingVertical: 24,
  },
  statLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  mainActionCard: {
    marginBottom: 24,
  },
  mainActionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F9FAFB',
  },
  mainActionDesc: {
    fontSize: 14,
    color: '#D1D5DB', // Gray 300
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#3B82F6', // Blue 500
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  subTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 12,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 4,
  },
  activityDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  activityScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10B981', // Emerald 500
  },
});
