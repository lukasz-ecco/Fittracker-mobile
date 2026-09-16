import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { WeightSummaryData } from '../../types/dashboard';
import { WeightChart } from './WeightChart';
import { AddWeightModal } from './AddWeightModal';
import { useRouter } from 'expo-router';

interface WeightTrackerCardProps {
  weightSummary: WeightSummaryData | null;
  onRecordWeight: (weight: number, date?: string, notes?: string) => Promise<boolean>;
}

export const WeightTrackerCard: React.FC<WeightTrackerCardProps> = ({
  weightSummary,
  onRecordWeight,
}) => {
  const router = useRouter();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const currentWeight = weightSummary?.currentWeight;
  const height = weightSummary?.height;
  const bmi = weightSummary?.bmi;
  const bmiCategory = weightSummary?.bmiCategory;
  const weightChange = weightSummary?.weightChange || 0;
  const history = weightSummary?.history || [];

  const getBmiBadgeVariant = () => {
    if (!bmiCategory) return 'neutral';
    if (bmiCategory === 'Waga prawidłowa') return 'success';
    if (bmiCategory === 'Nadwaga') return 'warning';
    if (bmiCategory === 'Otyłość' || bmiCategory === 'Niedowaga') return 'danger';
    return 'neutral';
  };

  return (
    <>
      <Card style={styles.card} blurIntensity={25}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="scale-outline" size={22} color="#10B981" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Waga i Parametry</Text>
            <Text style={styles.subText}>Śledzenie masy ciała i sylwetki</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setIsModalVisible(true)}
          >
            <Ionicons name="add" size={18} color="#10B981" />
            <Text style={styles.addBtnText}>Dodaj</Text>
          </TouchableOpacity>
        </View>

        {/* Główne kafelki parametrów: Waga, Wzrost, BMI */}
        <View style={styles.paramsGrid}>
          <View style={styles.paramBox}>
            <Text style={styles.paramLabel}>Aktualna waga</Text>
            <Text style={styles.paramValue}>
              {currentWeight ? `${currentWeight} kg` : '--'}
            </Text>
          </View>

          <View style={styles.paramBox}>
            <Text style={styles.paramLabel}>Wzrost</Text>
            <Text style={styles.paramValue}>
              {height ? `${height} cm` : '--'}
            </Text>
          </View>

          <View style={styles.paramBox}>
            <Text style={styles.paramLabel}>Indeks BMI</Text>
            <View style={styles.bmiWrap}>
              <Text style={styles.paramValue}>{bmi ? bmi : '--'}</Text>
            </View>
            {bmiCategory && (
              <View style={styles.badgeWrap}>
                <Badge variant={getBmiBadgeVariant() as any} label={bmiCategory} size="sm" />
              </View>
            )}
          </View>
        </View>

        {/* Wykres wagi na osi czasu */}
        <WeightChart history={history} weightChange={weightChange} />

        {/* Przejście do pełnych wymiarów ciała w profilu */}
        <TouchableOpacity
          style={styles.allMeasurementsLink}
          onPress={() => router.push('/profile/measurements')}
        >
          <Text style={styles.linkText}>Wszystkie obwody ciała (klatka, ramię, udo)</Text>
          <Ionicons name="chevron-forward" size={16} color="#60A5FA" />
        </TouchableOpacity>
      </Card>

      <AddWeightModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={onRecordWeight}
        initialWeight={currentWeight}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  subText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: 4,
  },
  addBtnText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  paramsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  paramBox: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paramLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  paramValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  bmiWrap: {
    alignItems: 'center',
  },
  badgeWrap: {
    marginTop: 4,
  },
  allMeasurementsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#60A5FA',
  },
});
