import React, { useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Badge } from '../../../components/ui/Badge';
import PlanCard from '../../../components/training-plans/PlanCard';
import PlanDayCard from '../../../components/training-plans/PlanDayCard';
import { useTrainingPlans } from '../../../hooks/useTrainingPlans';

export default function PlansScreen() {
  const router = useRouter();
  const { plans, activePlan, isLoading, error, fetchPlans, fetchActivePlan, activatePlan, deletePlan } =
    useTrainingPlans();

  const loadData = useCallback(() => {
    fetchPlans();
    fetchActivePlan();
  }, [fetchPlans, fetchActivePlan]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Nagłówek */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.title}>Cykle i Plany</Text>
          <CustomButton
            variant="outline"
            size="sm"
            icon={<Ionicons name="add" size={18} color="#3B82F6" />}
            title="Nowy plan"
            onPress={() => router.push('/plans/new' as any)}
          />
        </View>

        {isLoading && plans.length === 0 && !activePlan ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error && plans.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={loadData} style={{ marginTop: 16 }} />
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Sekcja: Aktywny Cykl */}
            {activePlan ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <Ionicons name="flash" size={20} color="#10B981" style={{ marginRight: 6 }} />
                    <Text style={styles.sectionTitle}>Aktywny Cykl Treningowy</Text>
                  </View>
                  <TouchableOpacity onPress={() => router.push(`/plans/${activePlan.id}` as any)}>
                    <Text style={styles.seeDetailsText}>Szczegóły</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.activePlanBanner}>
                  <Text style={styles.activePlanName}>{activePlan.name}</Text>
                  {activePlan.description ? (
                    <Text style={styles.activePlanDesc}>{activePlan.description}</Text>
                  ) : null}
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    <Badge
                      variant="info"
                      size="sm"
                      icon={<Ionicons name="calendar-outline" size={13} color="#60A5FA" />}
                      label={`Cykl: ${activePlan.cycleDays || (activePlan.workouts ? new Set(activePlan.workouts.map((w) => w.dayNumber)).size : 7)} dni`}
                    />
                    {activePlan.creator && activePlan.creator.id !== activePlan.user?.id ? (
                      <Badge
                        variant="purple"
                        size="sm"
                        icon={<Ionicons name="shield-checkmark" size={13} color="#C084FC" />}
                        label={`Trener: ${
                          `${activePlan.creator.name || ''} ${activePlan.creator.surrname || ''}`.trim() ||
                          activePlan.creator.email
                        }`}
                      />
                    ) : null}
                  </View>
                </View>

                {/* Dni aktywnego cyklu */}
                <View style={styles.daysList}>
                  {activePlan.workouts && activePlan.workouts.length > 0 ? (
                    activePlan.workouts.map((w, idx) => (
                      <PlanDayCard
                        key={w.id || idx}
                        workout={w}
                        dayIndex={idx}
                        onEdit={() => router.push(`/plans/${activePlan.id}` as any)}
                      />
                    ))
                  ) : (
                    <View style={styles.emptyDaysContainer}>
                      <Text style={styles.emptyDaysText}>Ten cykl nie ma jeszcze zaplanowanych dni.</Text>
                      <CustomButton
                        title="+ Dodaj pierwszy dzień"
                        onPress={() => router.push(`/plans/${activePlan.id}` as any)}
                        style={{ marginTop: 10 }}
                      />
                    </View>
                  )}
                </View>
              </View>
            ) : null}

            {/* Sekcja: Wszystkie Plany */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Wszystkie Plany</Text>
                <Badge variant="neutral" size="sm" label={String(plans.length)} />
              </View>

              {plans.length > 0 ? (
                plans.map((p) => (
                  <PlanCard
                    key={p.id}
                    plan={p}
                    onPress={() => router.push(`/plans/${p.id}` as any)}
                    onActivate={() => activatePlan(p.id)}
                    onDelete={() => deletePlan(p.id)}
                  />
                ))
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="calendar-outline" size={56} color="#4B5563" style={{ marginBottom: 12 }} />
                  <Text style={styles.emptyTitle}>Brak ułożonych planów treningowych</Text>
                  <Text style={styles.emptySubtitle}>
                    Ułóż swój pierwszy cykl treningowy lub poproś swojego trenera o jego przygotowanie!
                  </Text>
                  <CustomButton
                    title="Ułóż cykl treningowy"
                    onPress={() => router.push('/plans/new' as any)}
                    style={{ marginTop: 16 }}
                  />
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 60,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  seeDetailsText: {
    color: '#3B82F6',
    fontSize: 13,
    fontWeight: '600',
  },
  activePlanBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    marginBottom: 14,
  },
  activePlanName: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  activePlanDesc: {
    color: '#D1D5DB',
    fontSize: 13,
  },
  daysList: {
    marginTop: 4,
  },
  emptyDaysContainer: {
    padding: 16,
    alignItems: 'center',
  },
  emptyDaysText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  emptyTitle: {
    color: '#F3F4F6',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
