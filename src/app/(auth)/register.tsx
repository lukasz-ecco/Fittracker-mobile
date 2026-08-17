import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CustomInput } from '../../components/ui/CustomInput';
import { CustomButton } from '../../components/ui/CustomButton';
import { LinearGradient } from 'expo-linear-gradient';

export default function RegisterScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      setError('Wypełnij wszystkie pola.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Hasła nie są identyczne.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Rejestracja
      const registerResponse = await apiClient.post('/register', {
        email: email,
        password: password,
      });

      // 2. Automatyczne logowanie po pomyślnej rejestracji
      const loginResponse = await apiClient.post('/login', {
        email: email,
        password: password,
      });

      if (loginResponse.data && loginResponse.data.token) {
        await login(loginResponse.data.token, loginResponse.data.user || { id: 0, email, roles: ['ROLE_USER'] });
      } else {
        setError('Konto utworzone, ale automatyczne logowanie się nie powiodło.');
      }
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Wystąpił błąd podczas rejestracji.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <LinearGradient
          colors={['#1F2937', '#111827', '#030712']}
          style={StyleSheet.absoluteFill}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.formContainer}>
              <View style={styles.header}>
                <Text style={styles.title}>Dołącz do nas!</Text>
                <Text style={styles.subtitle}>Utwórz konto i zacznij śledzić swoje postępy</Text>
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <CustomInput
                label="Adres E-mail"
                placeholder="Twoj adres e-mail"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <CustomInput
                label="Hasło"
                placeholder="Wprowadź hasło"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <CustomInput
                label="Powtórz hasło"
                placeholder="Wprowadź hasło ponownie"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <CustomButton
                title="Zarejestruj się"
                onPress={handleRegister}
                isLoading={isLoading}
                style={{ marginTop: 24 }}
              />

              <View style={styles.footer}>
                <Text style={styles.footerText}>Masz już konto? </Text>
                <CustomButton
                  title="Zaloguj się"
                  variant="ghost"
                  onPress={() => router.push('/(auth)/login')}
                  style={styles.loginButton}
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    backgroundColor: 'rgba(31, 41, 55, 0.6)',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F9FAFB',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: '#F87171',
    textAlign: 'center',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  loginButton: {
    width: 'auto',
    paddingVertical: 4,
    marginVertical: 0,
  },
});
