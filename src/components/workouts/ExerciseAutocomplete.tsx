import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../api/client';
import { Exercise } from '../../types/workout';
import { Badge } from '../ui/Badge';

interface Props {
  onSelectExercise: (exercise: Exercise) => void;
  disabled?: boolean;
}

export default function ExerciseAutocomplete({ onSelectExercise, disabled }: Props) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Debounce search query (zwiększony do 400ms dla redukcji liczby zapytań)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch search results (dopiero od minimum 3 znaków z przerywaniem wiszących żądań)
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 3) {
      setResults([]);
      setIsLoading(false);
      setIsOpen(false);
      return;
    }

    const abortController = new AbortController();

    const search = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get<Exercise[]>('/exercises', {
          params: {
            search: debouncedQuery,
            limit: 20,
          },
          signal: abortController.signal,
        });

        const data = response.data || [];
        const items: Exercise[] = Array.isArray(data)
          ? data
          : (data as any)?.['hydra:member'] || [];
        setResults(items);
        setIsOpen(true);
      } catch (err: any) {
        if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
          console.error('Błąd wyszukiwania ćwiczeń:', err);
          setResults([]);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    search();

    return () => {
      abortController.abort();
    };
  }, [debouncedQuery]);

  const handleSelect = (exercise: Exercise) => {
    Keyboard.dismiss();
    setQuery('');
    setDebouncedQuery('');
    setResults([]);
    setIsOpen(false);
    onSelectExercise(exercise);
  };

  const handleClear = () => {
    setQuery('');
    setDebouncedQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.inputContainer, isOpen && results.length > 0 && styles.inputFocused]}>
        <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder="Wyszukaj i dodaj ćwiczenie (min. 3 znaki)..."
          placeholderTextColor="#6B7280"
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            if (results.length > 0 || query.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          editable={!disabled}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {isLoading ? (
          <ActivityIndicator size="small" color="#3B82F6" style={styles.actionIcon} />
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={handleClear} style={styles.actionIcon}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Autocomplete Dropdown List */}
      {isOpen && debouncedQuery.length > 0 && (
        <View style={styles.dropdown}>
          {results.length > 0 ? (
            <FlatList
              data={results}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
              showsVerticalScrollIndicator={true}
              persistentScrollbar={true}
              style={styles.list}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.item}
                  activeOpacity={0.7}
                  onPress={() => handleSelect(item)}
                >
                  <View style={styles.itemContent}>
                    <Text style={styles.itemName}>
                      {item.name}
                    </Text>
                    <View style={styles.itemMeta}>
                      <Badge
                        variant="neutral"
                        size="sm"
                        label={item.type || 'Ćwiczenie'}
                        style={{ marginRight: 6 }}
                      />
                      {item.difficulty ? (
                        <Text style={styles.difficultyText}>Trudność: {item.difficulty}/9</Text>
                      ) : null}
                    </View>
                  </View>
                  <Ionicons name="add-circle-outline" size={24} color="#3B82F6" />
                </TouchableOpacity>
              )}
            />
          ) : !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Nie znaleziono ćwiczenia "{debouncedQuery}"</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 50,
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 50,
  },
  inputFocused: {
    borderColor: '#3B82F6',
  },
  searchIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#F9FAFB',
    fontSize: 15,
    height: '100%',
  },
  actionIcon: {
    padding: 4,
    marginLeft: 6,
  },
  dropdown: {
    marginTop: 8,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    maxHeight: 380,
    overflow: 'hidden',
  },
  list: {
    maxHeight: 380,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  itemContent: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  emptyState: {
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
});
