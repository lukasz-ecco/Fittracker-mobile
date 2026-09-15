import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../../components/ui/GradientBackground';
import { CustomButton } from '../../../../components/ui/CustomButton';
import { useExerciseDetails } from '../../../../hooks/useExerciseDetails';
import { ExerciseDetailContent } from '../../../../components/workouts/ExerciseDetailContent';

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { exercise, isLoading, error, refetch } = useExerciseDetails(id);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Szczegóły ćwiczenia
          </Text>
          <View style={{ width: 24 }} />
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Ładowanie ćwiczenia...</Text>
          </View>
        ) : error || !exercise ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={56} color="#EF4444" style={{ marginBottom: 12 }} />
            <Text style={styles.errorText}>{error || 'Nie znaleziono ćwiczenia.'}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={refetch} style={{ marginTop: 16 }} />
          </View>
        ) : (
          <ExerciseDetailContent exercise={exercise} />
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
    paddingBottom: 16,
  },
  backButton: { padding: 4 },
  headerTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#9CA3AF',
    fontSize: 15,
    marginTop: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    textAlign: 'center',
  },
});
