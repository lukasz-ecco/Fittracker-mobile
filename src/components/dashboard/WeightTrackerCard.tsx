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
  onRecordWeight: (weight: number, date?: string, notes?: string, editId?: number | null) => Promise<boolean>;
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
            <Text style={styles.subText}>Masa ciała i kompozycja sylwetki</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setIsModalVisible(true)}
            activeOpacity={0.75}
          >
            <Ionicons name="add" size={16} color="#10B981" />
            <Text style={styles.addBtnText}>Zapisz</Text>
          </TouchableOpacity>
        </View>

        {/* Główne kafelki parametrów: Waga, Wzrost, BMI */}
        <View style={styles.paramsGrid}>
          <View style={[styles.paramBox, styles.paramBoxHighlight]}>
            <Text style={styles.paramLabel}>WAGA</Text>
            <Text style={styles.paramValueHighlight}>
              {currentWeight ? `${currentWeight}` : '--'}
              <Text style={styles.paramUnit}> kg</Text>
            </Text>
          </View>

          <View style={styles.paramBox}>
            <Text style={styles.paramLabel}>WZROST</Text>
            <Text style={styles.paramValue}>
              {height ? `${height}` : '--'}
              <Text style={styles.paramUnit}> cm</Text>
            </Text>
          </View>

          <View style={styles.paramBox}>
            <Text style={styles.paramLabel}>BMI</Text>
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
          activeOpacity={0.75}
        >
          <View style={styles.linkLeft}>
            <Ionicons name="body-outline" size={16} color="#60A5FA" />
            <Text style={styles.linkText}>Wszystkie obwody ciała (klatka, ramiona, uda)</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#60A5FA" />
        </TouchableOpacity>
      </Card>

      <AddWeightModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={onRecordWeight}
        initialWeight={currentWeight}
        history={history}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
    letterSpacing: 0.1,
  },
  subText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: 4,
  },
  addBtnText: {
    color: '#34D399',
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
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  paramBoxHighlight: {
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  paramLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  paramValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  paramValueHighlight: {
    fontSize: 19,
    fontWeight: '800',
    color: '#34D399',
  },
  paramUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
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
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  linkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#60A5FA',
    flex: 1,
  },
});
