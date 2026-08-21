import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Snackbar } from '../../../components/ui/Snackbar';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/client';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

export default function EditProfileScreen() {
  const { user, updateUser } = useAuth();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    surrname: user?.surrname || '',
    age: user?.age ? String(user.age) : '',
    gender: user?.gender || null, // 1 = Male, 2 = Female
    height: user?.height ? String(user.height) : '',
    weight: user?.weight ? String(user.weight) : '',
    profilePictureBase64: '',
  });

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Str = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setFormData({ ...formData, profilePictureBase64: base64Str });
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      // Prepare data for API (convert strings back to numbers if needed)
      const payload: any = {};
      if (formData.profilePictureBase64) {
        payload.profilePictureBase64 = formData.profilePictureBase64;
      }

      if (formData.age) payload.age = parseInt(formData.age, 10);
      if (formData.gender) payload.gender = formData.gender;
      if (formData.height) payload.height = parseInt(formData.height, 10);
      if (formData.weight) payload.weight = parseInt(formData.weight, 10);

      // API /me obsługuje standardowe JSON-y
      const response = await apiClient.patch(`/me`, payload, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      // Update AuthContext so changes reflect immediately
      if (response.data?.user) {
        updateUser(response.data.user);
      }

      // Show snackbar
      setShowSnackbar(true);
    } catch (error) {
      console.error(error);
      Alert.alert('Błąd', 'Nie udało się zaktualizować profilu.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 120}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.imageContainer}>
            <TouchableOpacity onPress={handlePickImage} style={styles.imagePickerButton}>
              {formData.profilePictureBase64 ? (
                <Image source={{ uri: formData.profilePictureBase64 }} style={styles.profileImage} />
              ) : user?.profilePicture ? (
                // Zakładając, że zdjęcia są serwowane z backendu pod określonym URL, tu można by dodać docelowy URL
                // Na razie jeśli backend zwraca samą nazwę, można złożyć URL (np. API_URL + '/uploads/avatars/' + user.profilePicture)
                // W tym przykładzie, jeśli nie mamy pełnego URL do wyświetlenia obecnego awatara, wyświetlamy placeholder
                <View style={styles.profileImagePlaceholder}>
                  <Text style={styles.profileImageText}>Zmień zdjęcie</Text>
                </View>
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <Text style={styles.profileImageText}>Dodaj zdjęcie</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Imię</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={formData.name}
            editable={false}
            placeholder="Podaj imię"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.label}>Nazwisko</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={formData.surrname}
            editable={false}
            placeholder="Podaj nazwisko"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.label}>Wiek</Text>
          <TextInput
            style={styles.input}
            value={formData.age}
            onChangeText={(text) => setFormData({ ...formData, age: text })}
            placeholder="Podaj wiek"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
          />

          <Text style={styles.label}>Płeć</Text>
          <View style={styles.genderContainer}>
            <TouchableOpacity
              style={[styles.genderButton, formData.gender === 1 && styles.genderActive, styles.genderDisabled]}
              onPress={() => { }}
              activeOpacity={1}
              disabled={true}
            >
              <Text style={[styles.genderText, formData.gender === 1 && styles.genderActiveText]}>Mężczyzna</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.genderButton, formData.gender === 2 && styles.genderActive, styles.genderDisabled]}
              onPress={() => { }}
              activeOpacity={1}
              disabled={true}
            >
              <Text style={[styles.genderText, formData.gender === 2 && styles.genderActiveText]}>Kobieta</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Wzrost (cm)</Text>
          <TextInput
            style={styles.input}
            value={formData.height}
            onChangeText={(text) => setFormData({ ...formData, height: text })}
            placeholder="Podaj wzrost w cm"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
          />

          <Text style={styles.label}>Waga (kg)</Text>
          <TextInput
            style={styles.input}
            value={formData.weight}
            onChangeText={(text) => setFormData({ ...formData, weight: text })}
            placeholder="Podaj wagę w kg"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
          />

          <CustomButton
            title="Zapisz zmiany"
            onPress={handleSave}
            disabled={isLoading}
            isLoading={isLoading}
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={showSnackbar}
        message="Zaktualizowano profil!"
        onHide={() => setShowSnackbar(false)}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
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
  inputDisabled: {
    backgroundColor: '#1F2937',
    color: '#6B7280',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imagePickerButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4B5563',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  profileImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  genderButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#374151',
    borderWidth: 1,
    borderColor: '#4B5563',
    alignItems: 'center',
  },
  genderActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#3B82F6',
  },
  genderDisabled: {
    opacity: 0.5,
  },
  genderText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '500',
  },
  genderActiveText: {
    color: '#60A5FA',
    fontWeight: 'bold',
  },
  saveButton: {
    marginTop: 20,
    marginBottom: 80,
  },
});
