import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import HistoryWorkoutCard from '../../../components/workouts/HistoryWorkoutCard';
import { useWorkouts } from '../../../hooks/useWorkouts';
import { useWorkoutTemplates } from '../../../hooks/useWorkoutTemplates';
import { Workout } from '../../../types/workout';

export default function WorkoutsHistoryScreen() {
  const router = useRouter();
  const { workouts, isLoading, error, execute } = useWorkouts('COMPLETED');
  const { createFromWorkout } = useWorkoutTemplates(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'PLAN' | 'FREESTYLE'>('ALL');

  useFocusEffect(
    useCallback(() => {
      execute();
    }, [execute])
  );

  // Tylko i wyłącznie historyczne (ukończone) treningi
  const completedWorkouts = useMemo(() => {
    if (!workouts) return [];
    return workouts
      .filter((w) => w.status === 'COMPLETED')
      .sort((a, b) => {
        const timeA = a.date ? new Date(a.date).getTime() : 0;
        const timeB = b.date ? new Date(b.date).getTime() : 0;
        return timeB - timeA; // Najnowsze na początku
      });
  }, [workouts]);

  // Statystyki sumaryczne
  const stats = useMemo(() => {
    const totalCount = completedWorkouts.length;
    const totalMinutes = completedWorkouts.reduce((acc, w) => acc + (w.duration || 0), 0);
    const totalVolume = completedWorkouts.reduce((acc, w) => acc + (w.volume || 0), 0);
    return {
      totalCount,
      totalHours: (totalMinutes / 60).toFixed(1),
      totalVolumeFormatted: Math.round(totalVolume).toLocaleString('pl-PL'),
    };
  }, [completedWorkouts]);

  // Filtrowanie po typie (Z planu / Spontaniczny) oraz wyszukiwaniu
  const filteredWorkouts = useMemo(() => {
    return completedWorkouts.filter((w) => {
      // Filtr pochodzenia
      if (filterType === 'PLAN' && !w.trainingPlanId) return false;
      if (filterType === 'FREESTYLE' && w.trainingPlanId) return false;

      // Filtr wyszukiwarki
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = (w.name || '').toLowerCase().includes(query);
        const matchesPlan = (w.trainingPlanName || '').toLowerCase().includes(query);
        const matchesExercise = (w.workoutExercises || []).some((we) =>
          we.exercise?.name?.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesPlan && !matchesExercise) {
          return false;
        }
      }

      return true;
    });
  }, [completedWorkouts, filterType, searchQuery]);

  const handleSaveAsTemplate = async (workoutId: number) => {
    const template = await createFromWorkout(workoutId);
    if (template) {
      router.push(`/workouts/templates/${template.id}` as any);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Nagłówek ekranu */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Historia Treningów</Text>
            <Text style={styles.subtitle}>Pełny dziennik odbytych sesji</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => router.push('/plans' as any)}
            >
              <Ionicons name="calendar-outline" size={16} color="#10B981" />
              <Text style={[styles.headerButtonText, { color: '#10B981' }]}>Plany</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => router.push('/workouts/exercises')}
            >
              <Ionicons name="book-outline" size={16} color="#3B82F6" />
              <Text style={styles.headerButtonText}>Atlas</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Pasek sumaryczny statystyk użytkownika */}
        {completedWorkouts.length > 0 && (
          <View style={styles.summaryBar}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{stats.totalCount}</Text>
              <Text style={styles.summaryLabel}>Ukończonych</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{stats.totalHours} h</Text>
              <Text style={styles.summaryLabel}>Łączny czas</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{stats.totalVolumeFormatted} kg</Text>
              <Text style={styles.summaryLabel}>Całkowity tonaż</Text>
            </View>
          </View>
        )}

        {/* Wyszukiwarka i filtry chipów */}
        {completedWorkouts.length > 0 && (
          <View style={styles.filterSection}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color="#6B7280" />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Szukaj po nazwie treningu lub ćwiczeniu..."
                placeholderTextColor="#6B7280"
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[styles.chip, filterType === 'ALL' && styles.activeChip]}
                onPress={() => setFilterType('ALL')}
              >
                <Text style={[styles.chipText, filterType === 'ALL' && styles.activeChipText]}>
                  Wszystkie ({completedWorkouts.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chip, filterType === 'PLAN' && styles.activeChip]}
                onPress={() => setFilterType('PLAN')}
              >
                <Text style={[styles.chipText, filterType === 'PLAN' && styles.activeChipText]}>
                  Z planu
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chip, filterType === 'FREESTYLE' && styles.activeChip]}
                onPress={() => setFilterType('FREESTYLE')}
              >
                <Text style={[styles.chipText, filterType === 'FREESTYLE' && styles.activeChipText]}>
                  Spontaniczne
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Zawartość listy */}
        {isLoading && !workouts ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={() => execute()} style={{ marginTop: 16 }} />
          </View>
        ) : filteredWorkouts && filteredWorkouts.length > 0 ? (
          <FlatList
            data={filteredWorkouts}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <HistoryWorkoutCard item={item} onSaveAsTemplate={handleSaveAsTemplate} />
            )}
            contentContainerStyle={styles.listContent}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            refreshing={isLoading}
            onRefresh={() => execute()}
          />
        ) : completedWorkouts.length === 0 ? (
          <View style={styles.centerContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="barbell-outline" size={44} color="#60A5FA" />
            </View>
            <Text style={styles.emptyText}>Brak historii treningów</Text>
            <Text style={styles.emptySubtext}>
              Gdy ukończysz trening (z planu lub spontaniczny), tutaj pojawi się jego szczegółowa rozpiska z podniesionymi kilogramami, liczbą serii i czasem.
            </Text>
            <CustomButton
              title="+ Rozpocznij trening"
              onPress={() => router.push('/workouts/new')}
              style={{ marginTop: 20 }}
            />
          </View>
        ) : (
          <View style={styles.centerContainer}>
            <Ionicons name="search-outline" size={44} color="#6B7280" style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>Brak wyników</Text>
            <Text style={styles.emptySubtext}>Żaden historyczny trening nie pasuje do Twoich filtrów.</Text>
          </View>
        )}

        {/* FAB: Rozpoczęcie nowego treningu */}
        <View style={styles.fabContainer}>
          <TouchableOpacity
            style={styles.fab}
            activeOpacity={0.85}
            onPress={() => router.push('/workouts/new')}
          >
            <Ionicons name="add" size={30} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 5,
  },
  headerButtonText: {
    color: '#3B82F6',
    fontWeight: '600',
    fontSize: 12,
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '700',
  },
  summaryLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    color: '#F9FAFB',
    fontSize: 14,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activeChip: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3B82F6',
  },
  chipText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  activeChipText: {
    color: '#60A5FA',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    color: '#F3F4F6',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#9CA3AF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 15,
    textAlign: 'center',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 96,
    right: 20,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
});
