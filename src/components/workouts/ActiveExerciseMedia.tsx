import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Exercise } from '../../types/workout';
import { getMediaUrl } from '../../utils/media';

interface ActiveExerciseMediaProps {
  exercise: Exercise;
  currentIndex: number;
  totalExercises: number;
}

export function ActiveExerciseMedia({ exercise, currentIndex, totalExercises }: ActiveExerciseMediaProps) {
  const gifSource = getMediaUrl(exercise.gifUrl);

  return (
    <View>
      <Text style={styles.progressText}>Ćwiczenie {currentIndex + 1} z {totalExercises}</Text>
      <Text style={styles.exerciseName}>{exercise.name}</Text>
      
      {gifSource ? (
        <View style={styles.gifContainer}>
          <Image 
            source={{ uri: gifSource }} 
            style={styles.gifImage} 
            resizeMode="contain"
          />
        </View>
      ) : (
        <View style={styles.noMediaContainer}>
          <Ionicons name="barbell-outline" size={48} color="#64748B" />
          <Text style={styles.noMediaText}>Brak podglądu animacji</Text>
        </View>
      )}
      
      {exercise.description && (
        <Text style={styles.descriptionText}>{exercise.description}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  progressText: {
    color: '#94A3B8',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  exerciseName: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  gifContainer: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  gifImage: {
    width: '100%',
    height: '100%',
  },
  noMediaContainer: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMediaText: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 8,
  },
  descriptionText: {
    color: '#CBD5E1',
    fontSize: 16,
    marginBottom: 24,
    lineHeight: 24,
  },
});
