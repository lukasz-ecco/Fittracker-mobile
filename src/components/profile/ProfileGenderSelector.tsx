import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProfileGenderSelectorProps {
  gender: number | null;
  onSelectGender: (gender: number) => void;
}

export const ProfileGenderSelector: React.FC<ProfileGenderSelectorProps> = ({
  gender,
  onSelectGender,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>PŁEĆ</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.genderButton, gender === 1 && styles.genderButtonActive]}
          onPress={() => onSelectGender(1)}
          activeOpacity={0.7}
        >
          <View style={[styles.iconWrap, gender === 1 && styles.iconWrapActive]}>
            <Ionicons
              name="male"
              size={18}
              color={gender === 1 ? '#60A5FA' : '#9CA3AF'}
            />
          </View>
          <Text style={[styles.genderText, gender === 1 && styles.genderTextActive]}>
            Mężczyzna
          </Text>
          {gender === 1 && (
            <View style={styles.checkDot}>
              <Ionicons name="checkmark" size={12} color="#3B82F6" />
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.genderButton, gender === 2 && styles.genderButtonActive]}
          onPress={() => onSelectGender(2)}
          activeOpacity={0.7}
        >
          <View style={[styles.iconWrap, gender === 2 && styles.iconWrapActive]}>
            <Ionicons
              name="female"
              size={18}
              color={gender === 2 ? '#F472B6' : '#9CA3AF'}
            />
          </View>
          <Text style={[styles.genderText, gender === 2 && styles.genderTextActive]}>
            Kobieta
          </Text>
          {gender === 2 && (
            <View style={styles.checkDot}>
              <Ionicons name="checkmark" size={12} color="#F472B6" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    gap: 10,
  },
  genderButtonActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderColor: 'rgba(59, 130, 246, 0.45)',
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  genderText: {
    flex: 1,
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
  genderTextActive: {
    color: '#F9FAFB',
    fontWeight: '700',
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
