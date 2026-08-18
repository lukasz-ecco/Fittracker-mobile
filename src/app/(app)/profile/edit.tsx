import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomButton } from '../../../components/ui/CustomButton';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/client';
import { useRouter } from 'expo-router';

export default function EditProfileScreen() {
  const { user, login } = useAuth(); // Assuming login or some update func can refresh user context
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    surrname: user?.surrname || '',
  });

  const handleSave = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      // API Platform uses application/merge-patch+json for PATCH requests
      const response = await apiClient.patch(`/users/${user.id}`, formData, {
        headers: {
          'Content-Type': 'application/merge-patch+json',
        }
      });
      Alert.alert('Sukces', 'Zaktualizowano profil!');
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Błąd', 'Nie udało się zaktualizować profilu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>Imię</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Podaj imię"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.label}>Nazwisko</Text>
          <TextInput
            style={styles.input}
            value={formData.surrname}
            onChangeText={(text) => setFormData({ ...formData, surrname: text })}
            placeholder="Podaj nazwisko"
            placeholderTextColor="#9CA3AF"
          />

          <CustomButton 
            title="Zapisz zmiany" 
            onPress={handleSave} 
            disabled={isLoading} 
            style={styles.saveButton}
          />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  label: {
    color: '#E5E7EB',
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#374151',
    color: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  saveButton: {
    marginTop: 20,
  },
});
