import { useState, useMemo, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import { ProfileFormData, ProfileUpdatePayload, BmiCategory } from '../types/profile';

export function useEditProfile() {
  const { user, updateUser } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<ProfileFormData>({
    name: user?.name || user?.firstName || '',
    surrname: user?.surrname || user?.lastName || '',
    age: user?.age ? String(user.age) : '',
    gender: user?.gender ?? null,
    height: user?.height ? String(user.height) : '',
    weight: user?.weight ? String(user.weight) : '',
    profilePictureBase64: '',
  });

  const updateField = useCallback(<K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrorMessage(null);
  }, []);

  const currentAvatarUrl = useMemo(() => {
    if (formData.profilePictureBase64) {
      return formData.profilePictureBase64;
    }
    if (!user?.profilePicture) return null;
    if (user.profilePicture.startsWith('http')) return user.profilePicture;
    const base = apiClient.defaults.baseURL?.replace(/\/api\/?$/, '') || 'http://10.0.2.2:80';
    const clean = user.profilePicture.startsWith('/') ? user.profilePicture : `/${user.profilePicture}`;
    if (!clean.includes('/uploads/')) {
      return `${base}/uploads/avatars${clean}`;
    }
    return `${base}${clean}`;
  }, [formData.profilePictureBase64, user?.profilePicture]);

  const handlePickImage = useCallback(async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        setErrorMessage('Wymagane jest uprawnienie dostępu do zdjęć.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]?.base64) {
        const base64Str = `data:image/jpeg;base64,${result.assets[0].base64}`;
        updateField('profilePictureBase64', base64Str);
      }
    } catch (e) {
      console.error('Błąd podczas wyboru zdjęcia:', e);
      setErrorMessage('Nie udało się wczytać zdjęcia.');
    }
  }, [updateField]);

  const bmiInfo = useMemo<BmiCategory | null>(() => {
    const h = parseFloat(formData.height);
    const w = parseFloat(formData.weight);
    if (!h || !w || h < 50 || w < 20) return null;

    const bmi = w / Math.pow(h / 100, 2);
    const rounded = Number(bmi.toFixed(1));

    if (rounded < 18.5) {
      return {
        value: rounded,
        label: 'Niedowaga',
        color: '#60A5FA',
        bgColor: 'rgba(96, 165, 250, 0.15)',
        description: 'Poniżej optymalnego zakresu masy ciała.',
      };
    }
    if (rounded < 25.0) {
      return {
        value: rounded,
        label: 'Waga prawidłowa',
        color: '#10B981',
        bgColor: 'rgba(16, 185, 129, 0.15)',
        description: 'Świetnie! Twoje BMI mieści się w zdrowym przedziale.',
      };
    }
    if (rounded < 30.0) {
      return {
        value: rounded,
        label: 'Nadwaga',
        color: '#F59E0B',
        bgColor: 'rgba(245, 158, 11, 0.15)',
        description: 'Warto zwrócić uwagę na bilans kaloryczny i aktywność.',
      };
    }
    return {
      value: rounded,
      label: 'Otyłość',
      color: '#EF4444',
      bgColor: 'rgba(239, 68, 68, 0.15)',
      description: 'Zalecany kontakt ze specjalistą lub trenerem.',
    };
  }, [formData.height, formData.weight]);

  const handleSave = useCallback(async () => {
    if (!user?.id) return false;

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const payload: ProfileUpdatePayload = {};

      if (formData.name.trim()) payload.name = formData.name.trim();
      if (formData.surrname.trim()) payload.surrname = formData.surrname.trim();

      if (formData.age) {
        const parsedAge = parseInt(formData.age, 10);
        if (isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
          setErrorMessage('Podaj poprawny wiek (1-120 lat).');
          setIsLoading(false);
          return false;
        }
        payload.age = parsedAge;
      }

      if (formData.gender !== null) {
        payload.gender = formData.gender;
      }

      if (formData.height) {
        const parsedHeight = parseInt(formData.height, 10);
        if (isNaN(parsedHeight) || parsedHeight < 40 || parsedHeight > 260) {
          setErrorMessage('Podaj poprawny wzrost (40-260 cm).');
          setIsLoading(false);
          return false;
        }
        payload.height = parsedHeight;
      }

      if (formData.weight) {
        const parsedWeight = parseInt(formData.weight, 10);
        if (isNaN(parsedWeight) || parsedWeight < 20 || parsedWeight > 300) {
          setErrorMessage('Podaj poprawną wagę (20-300 kg).');
          setIsLoading(false);
          return false;
        }
        payload.weight = parsedWeight;
      }

      if (formData.profilePictureBase64) {
        payload.profilePictureBase64 = formData.profilePictureBase64;
      }

      const response = await apiClient.patch('/me', payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.data?.user) {
        updateUser(response.data.user);
      }

      setSuccessMessage('Twój profil został zaktualizowany!');
      return true;
    } catch (error: any) {
      console.error('Błąd zapisu profilu:', error);
      const serverMsg = error.response?.data?.error || error.response?.data?.message;
      setErrorMessage(serverMsg || 'Wystąpił błąd podczas zapisywania profilu.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, formData, updateUser]);

  return {
    formData,
    updateField,
    currentAvatarUrl,
    handlePickImage,
    bmiInfo,
    isLoading,
    errorMessage,
    successMessage,
    setSuccessMessage,
    setErrorMessage,
    handleSave,
    user,
  };
}
