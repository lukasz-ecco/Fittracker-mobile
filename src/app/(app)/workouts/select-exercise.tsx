import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TextInput, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import ExerciseListItem from '../../../components/workouts/ExerciseListItem';
import { useSelectExercise } from '../../../hooks/useSelectExercise';

export default function SelectExerciseScreen() {
  const router = useRouter();
  const { workoutId, selected } = useLocalSearchParams();

  const {
    searchQuery,
    setSearchQuery,
    selectedIds,
    isLoading,
    error,
    execute,
    filteredExercises,
    toggleSelect
  } = useSelectExercise(workoutId, selected);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Ionicons
            name="arrow-back"
            size={28}
            color="#F9FAFB"
            onPress={() => router.back()}
            style={styles.backIcon}
          />
          <Text style={styles.title}>Wybierz ćwiczenia</Text>
          <View style={{ width: 28 }} />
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

        {isLoading ? (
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
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => (
              <ExerciseListItem
                item={item}
                isSelected={selectedIds.includes(item.id)}
                onToggleSelect={toggleSelect}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backIcon: { padding: 4 },
  title: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 200,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: { color: '#EF4444', textAlign: 'center' },
});
