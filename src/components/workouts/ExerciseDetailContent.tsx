import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { ExerciseDetail } from '../../types/workout';
import { getMediaUrl } from '../../utils/media';

interface Props {
  exercise: ExerciseDetail;
}

const getDifficultyColor = (diff: number) => {
  if (diff <= 2) return '#10B981';
  if (diff <= 4) return '#F59E0B';
  return '#EF4444';
};

const getDifficultyLabel = (diff: number) => {
  if (diff <= 2) return 'Początkujący';
  if (diff <= 4) return 'Średniozaawansowany';
  return 'Zaawansowany';
};

const getActivationStyle = (level?: string | null) => {
  switch (level?.toLowerCase()) {
    case 'high':
      return { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.5)', text: '#F87171' };
    case 'medium':
      return { bg: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 0.5)', text: '#FBBF24' };
    default:
      return { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 0.5)', text: '#34D399' };
  }
};

export function ExerciseDetailContent({ exercise }: Props) {
  const gifUrl = getMediaUrl(exercise.gifUrl);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Duży podgląd GIF z zachowaniem ostrości (contain) */}
      <View style={styles.mediaWrapper}>
        {gifUrl ? (
          <Image
            source={{ uri: gifUrl }}
            style={styles.gifImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.noMediaPlaceholder}>
            <Ionicons name="barbell-outline" size={64} color="#6B7280" />
            <Text style={styles.noMediaText}>Brak dostępnej animacji GIF</Text>
          </View>
        )}
      </View>

      {/* Tytuł i odznaki */}
      <View style={styles.titleSection}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <View style={styles.badgesRow}>
          <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(exercise.difficulty) }]}>
            <Text style={[styles.difficultyText, { color: getDifficultyColor(exercise.difficulty) }]}>
              Trudność: {exercise.difficulty}/5 ({getDifficultyLabel(exercise.difficulty)})
            </Text>
          </View>
          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>{exercise.type}</Text>
          </View>
        </View>
      </View>

      {/* Opis i technika */}
      <Card style={styles.infoCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="book-outline" size={20} color="#60A5FA" style={styles.sectionIcon} />
          <Text style={styles.sectionTitle}>Opis i technika</Text>
        </View>
        <Text style={styles.descriptionText}>
          {exercise.description?.trim() || 'Brak szczegółowego opisu dla tego ćwiczenia.'}
        </Text>
      </Card>

      {/* Partie mięśniowe */}
      <Card style={styles.infoCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="fitness-outline" size={20} color="#F472B6" style={styles.sectionIcon} />
          <Text style={styles.sectionTitle}>Zaangażowane partie mięśniowe</Text>
        </View>
        {exercise.muscles?.length ? (
          <View style={styles.musclesList}>
            {exercise.muscles.map((m) => {
              const act = getActivationStyle(m.activationLevel);
              return (
                <View key={m.id} style={styles.muscleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.muscleName}>{m.name}</Text>
                    {m.bodyPart && <Text style={styles.muscleBodyPart}>Partia: {m.bodyPart}</Text>}
                  </View>
                  <View style={[styles.actBadge, { backgroundColor: act.bg, borderColor: act.border }]}>
                    <Text style={[styles.actText, { color: act.text }]}>
                      {m.activationLabel || m.activationLevel || 'Zaangażowany'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.emptyText}>Brak przypisanych partii mięśniowych w bazie.</Text>
        )}
      </Card>

      {/* Wspierane cele */}
      <Card style={styles.infoCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy-outline" size={20} color="#FBBF24" style={styles.sectionIcon} />
          <Text style={styles.sectionTitle}>Wspierane cele treningowe</Text>
        </View>
        {exercise.supportedGoals?.length ? (
          <View style={styles.goalsContainer}>
            {exercise.supportedGoals.map((g) => (
              <View key={g.id} style={styles.goalPill}>
                <Ionicons name="checkmark-circle" size={16} color="#60A5FA" style={{ marginRight: 6 }} />
                <Text style={styles.goalText}>{g.label}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>Brak bezpośrednio przypisanych celów treningowych.</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  mediaWrapper: {
    width: '100%',
    height: 260,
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
  noMediaPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 16,
    marginBottom: 16,
  },
  noMediaText: { color: '#6B7280', fontSize: 14, marginTop: 8 },
  titleSection: { marginBottom: 16 },
  exerciseName: { color: '#F9FAFB', fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  badgesRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  difficultyBadge: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  difficultyText: { fontSize: 12, fontWeight: '600' },
  typeBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  typeText: { color: '#60A5FA', fontSize: 12, fontWeight: '600' },
  infoCard: { marginBottom: 14, padding: 16, borderRadius: 14 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionIcon: { marginRight: 8 },
  sectionTitle: { color: '#F9FAFB', fontSize: 16, fontWeight: '700' },
  descriptionText: { color: '#CBD5E1', fontSize: 14, lineHeight: 22 },
  musclesList: { gap: 10 },
  muscleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  muscleName: { color: '#F1F5F9', fontSize: 14, fontWeight: '600' },
  muscleBodyPart: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  actBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1 },
  actText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  emptyText: { color: '#94A3B8', fontSize: 13, fontStyle: 'italic' },
  goalsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  goalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 58, 138, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  goalText: { color: '#E0E7FF', fontSize: 13, fontWeight: '500' },
});
