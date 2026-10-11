import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProfileAvatarPickerProps {
  avatarUrl: string | null;
  name?: string;
  onPickImage: () => void;
}

export const ProfileAvatarPicker: React.FC<ProfileAvatarPickerProps> = ({
  avatarUrl,
  name,
  onPickImage,
}) => {
  const initial = name ? name.charAt(0).toUpperCase() : '?';

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPickImage}
        activeOpacity={0.8}
        style={styles.avatarWrapper}
      >
        <View style={styles.avatarGlow}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.initialText}>{initial}</Text>
            </View>
          )}
        </View>

        <View style={styles.cameraBadge}>
          <Ionicons name="camera" size={16} color="#FFFFFF" />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onPickImage}
        activeOpacity={0.7}
        style={styles.labelButton}
      >
        <Ionicons name="image-outline" size={14} color="#60A5FA" />
        <Text style={styles.labelText}>Zmień zdjęcie profilowe</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  avatarGlow: {
    width: 106,
    height: 106,
    borderRadius: 53,
    padding: 3,
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(59, 130, 246, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  initialText: {
    color: '#93C5FD',
    fontSize: 34,
    fontWeight: '800',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    borderWidth: 2.5,
    borderColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  labelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  labelText: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: '600',
  },
});
