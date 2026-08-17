import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { Card } from '../../../components/ui/Card';
import { useApi } from '../../../hooks/useApi';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CustomButton } from '../../../components/ui/CustomButton';

export interface Exercise {
  id: number;
  name: string;
  difficulty: number;
  type: string;
}

export default function ExercisesScreen() {
  const router = useRouter();
  const { data, isLoading, error, execute } = useApi<any>('/exercises', 'GET');
  const [searchQuery, setSearchQuery] = React.useState('');

  useEffect(() => {
    execute();
  }, [execute]);

  // Handle potential API Platform collection format (hydra:member or direct array)
  const exercises: Exercise[] = Array.isArray(data) 
    ? data 
    : (data?.['hydra:member'] || data?.member || []);

  const filteredExercises = exercises.filter((ex) => 
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDifficultyColor = (diff: number) => {
    if (diff <= 2) return '#10B981'; // Green
    if (diff <= 4) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.exerciseName}>{item.name}</Text>
        <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(item.difficulty) }]}>
          <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
            Trudność: {item.difficulty}/5
          </Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <View style={styles.typeTag}>
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.title}>Baza ćwiczeń</Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Szukaj ćwiczenia..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {isLoading && exercises.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={() => execute()} style={{ marginTop: 16 }} />
          </View>
        ) : (
          <FlatList
            data={filteredExercises}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderExerciseItem}
            contentContainerStyle={styles.listContent}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Ionicons name="search-outline" size={48} color="#4B5563" style={{ marginBottom: 16 }} />
                <Text style={styles.emptyText}>Nie znaleziono ćwiczeń.</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(31, 41, 55, 0.6)', // Gray 800 with opacity
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F9FAFB',
    height: 44,
    fontSize: 16,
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
  emptyText: {
    color: '#9CA3AF',
    fontSize: 16,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Zapewnia miejsce na bezproblemowe przewijanie ponad dolnym paskiem
  },
  card: {
    marginBottom: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  exerciseName: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 12,
  },
  difficultyBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
  },
  typeTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)', // Blue tint
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    color: '#60A5FA', // Blue 400
    fontSize: 12,
    fontWeight: '500',
  },
});
