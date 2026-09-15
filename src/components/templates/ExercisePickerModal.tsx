import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../api/client';
import { Exercise } from '../../types/workout';
import ExerciseListItem from '../workouts/ExerciseListItem';
import { CustomButton } from '../ui/CustomButton';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAddExercises: (selectedExercises: Exercise[]) => void;
}

const PAGE_SIZE = 20;

export default function ExercisePickerModal({ visible, onClose, onAddExercises }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedExercisesMap, setSelectedExercisesMap] = useState<Record<number, Exercise>>({});
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset when modal opens
  useEffect(() => {
    if (visible) {
      setSelectedExercisesMap({});
      setSearchQuery('');
      setDebouncedQuery('');
    }
  }, [visible]);

  const fetchExercises = useCallback(
    async (targetPage: number, query: string, mode: 'init' | 'more' = 'init') => {
      if (mode === 'init') {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        const response = await apiClient.get<Exercise[]>('/exercises', {
          params: {
            search: query.trim() || undefined,
            page: targetPage,
            limit: PAGE_SIZE,
          },
        });

        const data = response.data || [];
        const newItems: Exercise[] = Array.isArray(data)
          ? data
          : (data as any)?.['hydra:member'] || (data as any)?.member || [];

        if (mode === 'more') {
          setExercises((prev) => {
            const existingIds = new Set(prev.map((e) => e.id));
            const filteredNew = newItems.filter((e) => !existingIds.has(e.id));
            return [...prev, ...filteredNew];
          });
        } else {
          setExercises(newItems);
        }

        setHasMore(newItems.length >= PAGE_SIZE);
        setPage(targetPage);
      } catch (err: any) {
        console.error('Błąd pobierania ćwiczeń:', err);
        setError('Nie udało się pobrać ćwiczeń.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    []
  );

  const isFirstMount = useRef(true);
  useEffect(() => {
    if (!visible) return;
    if (isFirstMount.current) {
      isFirstMount.current = false;
      fetchExercises(1, debouncedQuery, 'init');
      return;
    }
    setPage(1);
    fetchExercises(1, debouncedQuery, 'init');
  }, [debouncedQuery, visible, fetchExercises]);

  const handleEndReached = () => {
    if (!isLoading && !isLoadingMore && hasMore) {
      fetchExercises(page + 1, debouncedQuery, 'more');
    }
  };

  const toggleSelect = (item: Exercise) => {
    setSelectedExercisesMap((prev) => {
      const copy = { ...prev };
      if (copy[item.id]) {
        delete copy[item.id];
      } else {
        copy[item.id] = item;
      }
      return copy;
    });
  };

  const handleConfirm = () => {
    const selectedList = Object.values(selectedExercisesMap);
    if (selectedList.length > 0) {
      onAddExercises(selectedList);
    }
    onClose();
  };

  const selectedCount = Object.keys(selectedExercisesMap).length;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={26} color="#F9FAFB" />
          </TouchableOpacity>
          <Text style={styles.title}>Dodaj ćwiczenia do szablonu</Text>
          <View style={{ width: 26 }} />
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
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error && exercises.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton
              title="Spróbuj ponownie"
              onPress={() => fetchExercises(1, debouncedQuery, 'init')}
              style={{ marginTop: 16 }}
            />
          </View>
        ) : (
          <FlatList
            data={exercises}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <ExerciseListItem
                item={item}
                isSelected={!!selectedExercisesMap[item.id]}
                onToggleSelect={() => toggleSelect(item)}
              />
            )}
            contentContainerStyle={styles.listContent}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              isLoadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#3B82F6" />
                  <Text style={styles.footerText}>Ładowanie kolejnych ćwiczeń...</Text>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Ionicons name="search-outline" size={48} color="#4B5563" style={{ marginBottom: 16 }} />
                <Text style={styles.emptyText}>Nie znaleziono ćwiczeń.</Text>
              </View>
            }
          />
        )}

        {selectedCount > 0 && (
          <View style={styles.footerConfirm}>
            <CustomButton
              title={`Dodaj wybrane (${selectedCount})`}
              onPress={handleConfirm}
            />
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  closeBtn: {
    padding: 4,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 15,
  },
  clearBtn: {
    padding: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: { color: '#EF4444', textAlign: 'center' },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 15,
    textAlign: 'center',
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
  footerConfirm: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
});
