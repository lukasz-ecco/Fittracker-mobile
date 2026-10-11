import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BmiCategory } from '../../types/profile';

interface ProfileBmiPreviewProps {
  bmiInfo: BmiCategory | null;
}

export const ProfileBmiPreview: React.FC<ProfileBmiPreviewProps> = ({ bmiInfo }) => {
  if (!bmiInfo) return null;

  return (
    <View style={[styles.card, { borderColor: `${bmiInfo.color}40` }]}>
      <View style={styles.headerRow}>
        <View style={styles.leftInfo}>
          <View style={[styles.iconBox, { backgroundColor: bmiInfo.bgColor }]}>
            <Ionicons name="speedometer-outline" size={16} color={bmiInfo.color} />
          </View>
          <View>
            <Text style={styles.title}>Wskaźnik masy ciała (BMI)</Text>
            <Text style={styles.description}>{bmiInfo.description}</Text>
          </View>
        </View>

        <View style={[styles.badge, { backgroundColor: bmiInfo.bgColor }]}>
          <Text style={[styles.badgeValue, { color: bmiInfo.color }]}>
            {bmiInfo.value}
          </Text>
          <Text style={[styles.badgeLabel, { color: bmiInfo.color }]}>
            {bmiInfo.label}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E5E7EB',
    letterSpacing: 0.2,
  },
  description: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  badge: {
    alignItems: 'flex-end',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  badgeValue: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  badgeLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
