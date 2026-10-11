import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Snackbar } from '../../../components/ui/Snackbar';
import { Card } from '../../../components/ui/Card';
import { useEditProfile } from '../../../hooks/useEditProfile';
import { ProfileAvatarPicker } from '../../../components/profile/ProfileAvatarPicker';
import { ProfileInputField } from '../../../components/profile/ProfileInputField';
import { ProfileGenderSelector } from '../../../components/profile/ProfileGenderSelector';
import { ProfileBmiPreview } from '../../../components/profile/ProfileBmiPreview';

export default function EditProfileScreen() {
  const router = useRouter();
  const {
    formData,
    updateField,
    currentAvatarUrl,
    handlePickImage,
    bmiInfo,
    isLoading,
    errorMessage,
    successMessage,
    setSuccessMessage,
    handleSave,
    user,
  } = useEditProfile();

  const onSavePress = async () => {
    const success = await handleSave();
    if (success) {
      setTimeout(() => {
        router.back();
      }, 900);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Awatar i zmiana zdjęcia */}
            <ProfileAvatarPicker
              avatarUrl={currentAvatarUrl}
              name={formData.name || user?.email}
              onPickImage={handlePickImage}
            />

            {/* Komunikat o błędzie */}
            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color="#EF4444" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {/* Karta: Dane podstawowe */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="person-outline" size={17} color="#60A5FA" />
                <Text style={styles.sectionTitle}>Dane podstawowe</Text>
              </View>

              <ProfileInputField
                label="Imię"
                icon="person-outline"
                value={formData.name}
                onChangeText={(text) => updateField('name', text)}
                placeholder="Twoje imię"
              />

              <ProfileInputField
                label="Nazwisko"
                icon="person-outline"
                value={formData.surrname}
                onChangeText={(text) => updateField('surrname', text)}
                placeholder="Twoje nazwisko"
              />

              <ProfileGenderSelector
                gender={formData.gender}
                onSelectGender={(g) => updateField('gender', g)}
              />
            </Card>

            {/* Karta: Parametry fizyczne */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="fitness-outline" size={17} color="#A78BFA" />
                <Text style={styles.sectionTitle}>Parametry ciała i wiek</Text>
              </View>

              <ProfileInputField
                label="Wiek"
                icon="calendar-outline"
                value={formData.age}
                onChangeText={(text) => updateField('age', text)}
                placeholder="Wiek"
                unit="lat"
                keyboardType="numeric"
              />

              <View style={styles.twoColumnRow}>
                <View style={styles.flex1}>
                  <ProfileInputField
                    label="Wzrost"
                    icon="resize-outline"
                    value={formData.height}
                    onChangeText={(text) => updateField('height', text)}
                    placeholder="Wzrost"
                    unit="cm"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.flex1}>
                  <ProfileInputField
                    label="Waga"
                    icon="scale-outline"
                    value={formData.weight}
                    onChangeText={(text) => updateField('weight', text)}
                    placeholder="Waga"
                    unit="kg"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Dynamiczny podgląd BMI */}
              <ProfileBmiPreview bmiInfo={bmiInfo} />
            </Card>

            {/* Przycisk zapisu */}
            <CustomButton
              title="Zapisz zmiany"
              onPress={onSavePress}
              disabled={isLoading}
              isLoading={isLoading}
              style={styles.saveButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>

        <Snackbar
          visible={!!successMessage}
          message={successMessage || ''}
          onHide={() => setSuccessMessage(null)}
        />
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 12,
    paddingBottom: 130, // Zapewnia, że pływający CustomTabBar nie nachodzi na przycisk zapisu
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '500',
  },
  sectionCard: {
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.2,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 20,
  },
});
