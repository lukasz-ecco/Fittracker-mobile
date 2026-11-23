import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TextInput, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { Card } from '../../../components/ui/Card';
import apiClient from '../../../api/client';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CustomButton } from '../../../components/ui/CustomButton';
import { getMediaUrl } from '../../../utils/media';

export interface Exercise {
  id: number;
  name: string;
  difficulty: number;
  type: string;
  gifUrl?: string | null;
  description?: string | null;
}

const PAGE_SIZE = 20;

export default function ExercisesScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Debounce search query (zwiększony do 400ms)
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 400);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const fetchExercises = useCallback(
    async (pageToFetch: number, query: string, mode: 'initial' | 'refresh' | 'append') => {
      const trimmedQuery = query.trim();
      // Jeśli użytkownik wpisał 1 lub 2 znaki, nie wysyłamy ciężkiego zapytania
      if (trimmedQuery.length > 0 && trimmedQuery.length < 3) {
        return;
      }

      // Przerywamy poprzednie zapytanie tylko przy nowym wyszukiwaniu lub odświeżaniu
      if (mode === 'initial' || mode === 'refresh') {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();
      }

      if (mode === 'initial') setIsLoading(true);
      if (mode === 'refresh') setIsRefreshing(true);
      if (mode === 'append') setIsLoadingMore(true);
      setError(null);

      try {
        const response = await apiClient.get<Exercise[]>('/exercises', {
          params: {
            page: pageToFetch,
            limit: PAGE_SIZE,
            search: trimmedQuery || undefined,
          },
          signal: abortControllerRef.current?.signal,
        });

        const newItems = response.data;
        if (newItems.length < PAGE_SIZE) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }

        if (mode === 'append') {
          setExercises((prev) => [...prev, ...newItems]);
        } else {
          setExercises(newItems);
        }
      } catch (err: any) {
        if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          console.error('Błąd pobierania bazy ćwiczeń:', err);
          const msg =
            err.response?.data?.error ||
            err.response?.data?.message ||
            'Nie udało się pobrać ćwiczeń.';
          setError(msg);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsLoadingMore(false);
      }
    },
    []
  );

  // Re-fetch when debouncedQuery changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchExercises(1, debouncedQuery, 'initial');
  }, [debouncedQuery, fetchExercises]);

  const handleRefresh = () => {
    setPage(1);
    fetchExercises(1, debouncedQuery, 'refresh');
  };

  const handleLoadMore = () => {
    if (!isLoading && !isLoadingMore && !isRefreshing && hasMore && exercises.length >= PAGE_SIZE) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchExercises(nextPage, debouncedQuery, 'append');
    }
  };

  const handleRetry = () => {
    setPage(1);
    fetchExercises(1, debouncedQuery, 'refresh');
  };

  const getDifficultyColor = (diff: number) => {
    if (diff <= 2) return '#10B981'; // Green
    if (diff <= 4) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const gifUrl = getMediaUrl(item.gifUrl);

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: '/workouts/exercise/[id]', params: { id: item.id } } as any)}
      >
        <Card style={styles.card}>
          <View style={styles.cardRow}>
            {gifUrl ? (
              <Image
                source={{ uri: gifUrl }}
                style={styles.exerciseImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="barbell-outline" size={28} color="#6B7280" />
              </View>
            )}

            <View style={styles.cardDetails}>
              <View style={styles.cardHeader}>
                <Text style={styles.exerciseName} numberOfLines={2}>{item.name}</Text>
              </View>
              <View style={styles.cardFooter}>
                <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(item.difficulty) }]}>
                  <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
                    Trudność: {item.difficulty}/5
                  </Text>
                </View>
                <View style={styles.typeTag}>
                  <Text style={styles.typeText}>{item.type}</Text>
                </View>
              </View>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#6B7280" style={{ marginLeft: 8 }} />
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#3B82F6" />
        <Text style={styles.footerText}>Ładowanie kolejnych ćwiczeń...</Text>
      </View>
    );
  };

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
            autoCorrect={false}
          />
          {isLoading || (searchQuery.trim().length >= 3 && searchQuery !== debouncedQuery) ? (
            <ActivityIndicator size="small" color="#3B82F6" style={{ marginRight: 4 }} />
          ) : searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ) : null}
        </View>

        {isLoading || (searchQuery.trim().length >= 3 && searchQuery !== debouncedQuery) ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error && exercises.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton
              title="Spróbuj ponownie"
              onPress={handleRetry}
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          <FlatList
            data={exercises}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderExerciseItem}
            contentContainerStyle={styles.listContent}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            ListFooterComponent={renderFooter}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor="#3B82F6"
                colors={['#3B82F6']}
              />
            }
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
    backgroundColor: 'rgba(31, 41, 55, 0.6)',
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
  clearButton: {
    padding: 4,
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
    paddingBottom: 100,
  },
  card: {
    marginBottom: 12,
    padding: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseImage: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginRight: 12,
  },
  imagePlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  cardHeader: {
    marginBottom: 6,
  },
  exerciseName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '600',
  },
  difficultyBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  typeTag: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '500',
  },
  footerLoader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
});
