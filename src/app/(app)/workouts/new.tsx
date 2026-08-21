import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { useApi } from '../../../hooks/useApi';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Workout } from '../../../types/workout';

export default function NewWorkoutScreen() {
  const router = useRouter();

  const defaultName = `Trening - ${new Date().toLocaleDateString('pl-PL')}`;
  const [name, setName] = useState(defaultName);
  const [description, setDescription] = useState('');

  const { execute, isLoading, error } = useApi<Workout>('/workouts', 'POST');

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę treningu.');
      return;
    }

    try {
      const payload: any = {
        name: name.trim(),
        date: new Date().toISOString()
      };
      if (description.trim()) {
        payload.description = description.trim();
      }

      const newWorkout = await execute({ data: payload });

      if (newWorkout && newWorkout.id) {
        router.replace(`/workouts/${newWorkout.id}` as any);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Błąd', 'Nie udało się utworzyć treningu.');
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <Ionicons
              name="arrow-back"
              size={28}
              color="#F9FAFB"
              onPress={() => router.back()}
              style={styles.backIcon}
            />
            <Text style={styles.title}>Nowy Trening</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nazwa treningu</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Np. Klatka i triceps"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Notatki (opcjonalnie)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Dodatkowe informacje..."
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </ScrollView>

          <View style={styles.footer}>
            <CustomButton
              title="Rozpocznij Trening"
              onPress={handleCreate}
              isLoading={isLoading}
            />
          </View>
        </KeyboardAvoidingView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backIcon: {
    padding: 4,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 200,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    color: '#D1D5DB', // Gray 300
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#374151', // Gray 700
    borderRadius: 12,
    padding: 16,
    color: '#F9FAFB',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#4B5563', // Gray 600
  },
  textArea: {
    height: 120,
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 80 : 100,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'transparent',
  },
});
