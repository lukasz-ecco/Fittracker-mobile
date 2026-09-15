import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../../api/client';
import { WorkoutTemplate } from '../../types/workoutTemplate';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (template: WorkoutTemplate) => void;
}

export default function WorkoutTemplatePickerModal({ visible, onClose, onSelect }: Props) {
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loadingTemplateId, setLoadingTemplateId] = useState<number | null>(null);

  const loadTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/workout-templates');
      const data = response.data;
      if (Array.isArray(data)) {
        setTemplates(data);
      } else if (data && Array.isArray((data as any)['hydra:member'])) {
        setTemplates((data as any)['hydra:member']);
      } else if (data && Array.isArray((data as any).templates)) {
        setTemplates((data as any).templates);
      } else {
        setTemplates([]);
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Nie udało się pobrać szablonów.';
      setError(msg);
      setTemplates([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      setSearch('');
      setLoadingTemplateId(null);
      loadTemplates();
    }
  }, [visible, loadTemplates]);

  const filteredTemplates = useMemo(() => {
    const list = Array.isArray(templates) ? templates : [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter((t) => (t.name || '').toLowerCase().includes(q));
  }, [templates, search]);

  const handleSelectTemplate = async (template: WorkoutTemplate) => {
    if (template.exercises && Array.isArray(template.exercises) && template.exercises.length > 0) {
      onClose();
      setTimeout(() => onSelect(template), 50);
      return;
    }
    setLoadingTemplateId(template.id);
    try {
      const response = await apiClient.get<WorkoutTemplate>(`/workout-templates/${template.id}`);
      onClose();
      setTimeout(() => onSelect(response.data || template), 50);
    } catch {
      onClose();
      setTimeout(() => onSelect(template), 50);
    } finally {
      setLoadingTemplateId(null);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      {/*
       * Bez transparent={true} – identyczny wzorzec jak ExercisePickerModal
       * który działa poprawnie na Fabric/Android (flex:1 działa bez transparent).
       */}
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={26} color="#F9FAFB" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Wybierz Szablon</Text>
            <Text style={styles.subtitle}>Zaimportuj ćwiczenia do nowego treningu</Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        {/* Search bar */}
        {templates.length > 2 && (
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Szukaj szablonu po nazwie..."
              placeholderTextColor="#6B7280"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Body */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Ładowanie Twoich szablonów...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Ionicons name="alert-circle-outline" size={48} color="#EF4444" style={{ marginBottom: 12 }} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={loadTemplates}>
              <Text style={styles.retryBtnText}>Spróbuj ponownie</Text>
            </TouchableOpacity>
          </View>
        ) : templates.length === 0 ? (
          <View style={styles.centerContainer}>
            <Ionicons name="bookmark-outline" size={54} color="#4B5563" style={{ marginBottom: 14 }} />
            <Text style={styles.emptyTitle}>Brak szablonów treningowych</Text>
            <Text style={styles.emptyText}>
              Nie masz jeszcze zapisanych żadnych szablonów. Zapisz bieżący trening jako szablon
              przyciskiem „Zapisz jako szablon".
            </Text>
            <TouchableOpacity style={styles.closeActionBtn} onPress={onClose}>
              <Text style={styles.closeActionBtnText}>Wróć do tworzenia</Text>
            </TouchableOpacity>
          </View>
        ) : filteredTemplates.length === 0 ? (
          <View style={styles.centerContainer}>
            <Ionicons name="search-outline" size={48} color="#4B5563" style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>Brak szablonów pasujących do frazy „{search}".</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollList}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.listHeader}>
              Dostępne szablony ({filteredTemplates.length})
            </Text>

            {filteredTemplates.map((template) => {
              const count = template.exercises?.length ?? template.exercisesCount ?? 0;
              const isSelectedLoading = loadingTemplateId === template.id;

              return (
                <TouchableOpacity
                  key={template.id}
                  style={styles.templateCard}
                  onPress={() => handleSelectTemplate(template)}
                  disabled={isSelectedLoading}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.cardIconBox}>
                      <Ionicons name="barbell-outline" size={22} color="#60A5FA" />
                    </View>
                    <View style={styles.cardHeaderText}>
                      <Text style={styles.templateName}>{template.name}</Text>
                      {template.description ? (
                        <Text style={styles.templateDesc} numberOfLines={2}>
                          {template.description}
                        </Text>
                      ) : null}
                    </View>
                    {isSelectedLoading ? (
                      <ActivityIndicator size="small" color="#3B82F6" />
                    ) : (
                      <View style={styles.chooseBadge}>
                        <Text style={styles.chooseBadgeText}>Wybierz</Text>
                        <Ionicons name="chevron-forward" size={14} color="#93C5FD" />
                      </View>
                    )}
                  </View>

                  {template.exercises && template.exercises.length > 0 && (
                    <View style={styles.exercisesPreview}>
                      <Text style={styles.previewTitle}>
                        {count} {count === 1 ? 'ćwiczenie' : count <= 4 ? 'ćwiczenia' : 'ćwiczeń'}:
                      </Text>
                      <View style={styles.exerciseChipsRow}>
                        {template.exercises.slice(0, 4).map((ex, idx) => (
                          <View key={ex.id || idx} style={styles.exerciseChip}>
                            <Text style={styles.exerciseChipText} numberOfLines={1}>
                              {ex.exercise?.name || `Ćwiczenie ${idx + 1}`}
                            </Text>
                          </View>
                        ))}
                        {template.exercises.length > 4 && (
                          <View style={[styles.exerciseChip, styles.exerciseChipMore]}>
                            <Text style={styles.exerciseChipMoreText}>
                              +{template.exercises.length - 4} więcej
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 44,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  backBtn: { padding: 6 },
  headerTextContainer: { flex: 1, marginLeft: 12 },
  title: { color: '#F9FAFB', fontSize: 20, fontWeight: 'bold' },
  subtitle: { color: '#9CA3AF', fontSize: 13, marginTop: 2 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: '#F9FAFB', fontSize: 14, padding: 0 },
  scrollList: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  listHeader: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  templateCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardHeaderText: { flex: 1, marginRight: 8 },
  templateName: { color: '#F9FAFB', fontSize: 16, fontWeight: '700', marginBottom: 2 },
  templateDesc: { color: '#9CA3AF', fontSize: 13, lineHeight: 18 },
  chooseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.18)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  chooseBadgeText: { color: '#93C5FD', fontSize: 13, fontWeight: '600' },
  exercisesPreview: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  previewTitle: { color: '#9CA3AF', fontSize: 12, fontWeight: '500', marginBottom: 8 },
  exerciseChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  exerciseChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    maxWidth: 160,
  },
  exerciseChipText: { color: '#D1D5DB', fontSize: 12 },
  exerciseChipMore: { backgroundColor: 'rgba(59, 130, 246, 0.12)' },
  exerciseChipMoreText: { color: '#93C5FD', fontSize: 12, fontWeight: '500' },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: { color: '#9CA3AF', fontSize: 14, marginTop: 14 },
  emptyTitle: {
    color: '#F9FAFB',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  closeActionBtn: {
    backgroundColor: '#334155',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  closeActionBtnText: { color: '#F9FAFB', fontSize: 14, fontWeight: '600' },
  errorText: {
    color: '#F87171',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  retryBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  retryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
});
