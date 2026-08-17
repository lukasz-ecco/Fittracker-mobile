import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { Card } from '../../../components/ui/Card';
import { CustomButton } from '../../../components/ui/CustomButton';
import { useApi } from '../../../hooks/useApi';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export interface Workout {
  id: number;
  name: string;
  date: string;
  duration: number | null;
  volume: number | null;
  notes: string | null;
}

export default function WorkoutsScreen() {
  const router = useRouter();
  const { data: workouts, isLoading, error, execute } = useApi<Workout[]>('/workouts', 'GET');

  useEffect(() => {
    execute();
  }, [execute]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderWorkoutItem = ({ item }: { item: Workout }) => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => {
        // Docelowo: nawigacja do szczegółów treningu
        // router.push(`/workouts/${item.id}`);
      }}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.workoutName}>{item.name}</Text>
          <Text style={styles.workoutDate}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.cardStats}>
          {item.duration !== null && (
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={16} color="#9CA3AF" />
              <Text style={styles.statText}>{item.duration} min</Text>
            </View>
          )}
          {item.volume !== null && (
            <View style={styles.statItem}>
              <Ionicons name="barbell-outline" size={16} color="#9CA3AF" />
              <Text style={styles.statText}>{item.volume} kg</Text>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Twoje Treningi</Text>
          <TouchableOpacity 
            style={styles.exercisesButton}
            onPress={() => router.push('/workouts/exercises')}
          >
            <Ionicons name="book-outline" size={20} color="#3B82F6" />
            <Text style={styles.exercisesButtonText}>Baza ćwiczeń</Text>
          </TouchableOpacity>
        </View>

        {isLoading && !workouts ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={() => execute()} style={{ marginTop: 16 }} />
          </View>
        ) : workouts && workouts.length > 0 ? (
          <FlatList
            data={workouts}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderWorkoutItem}
            contentContainerStyle={styles.listContent}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            refreshing={isLoading}
            onRefresh={() => execute()}
          />
        ) : (
          <View style={styles.centerContainer}>
            <Ionicons name="barbell" size={64} color="#4B5563" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyText}>Nie masz jeszcze żadnych treningów.</Text>
            <Text style={styles.emptySubtext}>Rozpocznij swój pierwszy trening!</Text>
          </View>
        )}

        <View style={styles.fabContainer}>
          <TouchableOpacity 
            style={styles.fab}
            activeOpacity={0.8}
            onPress={() => {
              // Docelowo: nawigacja do tworzenia nowego treningu
              // router.push('/workouts/new');
            }}
          >
            <Ionicons name="add" size={32} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#F9FAFB', // Gray 50
    fontSize: 28,
    fontWeight: 'bold',
  },
  exercisesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)', // Blue with low opacity
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  exercisesButtonText: {
    color: '#3B82F6',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#EF4444', // Red 500
    fontSize: 16,
    textAlign: 'center',
  },
  emptyText: {
    color: '#F3F4F6', // Gray 100
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#9CA3AF', // Gray 400
    fontSize: 14,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Miejsce na FAB
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  workoutName: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  workoutDate: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  cardStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    color: '#D1D5DB', // Gray 300
    fontSize: 14,
    marginLeft: 6,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 96,
    right: 24,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#3B82F6', // Blue 500
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
