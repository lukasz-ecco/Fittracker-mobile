import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CustomButton } from '../ui/CustomButton';

interface PhoneStepsModalProps {
  visible: boolean;
  onClose: () => void;
  onRequestPermission?: () => void;
  isPedometerAvailable: boolean;
  hasStepPermission: boolean;
}

export const PhoneStepsModal: React.FC<PhoneStepsModalProps> = ({
  visible,
  onClose,
  onRequestPermission,
  isPedometerAvailable,
  hasStepPermission,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={35} tint="dark" style={styles.overlay}>
        <View style={styles.modalBox}>
          <View style={styles.header}>
            <View style={styles.headerIconCircle}>
              <Ionicons name="footsteps" size={24} color="#10B981" />
            </View>
            <Text style={styles.title}>Automatyczne Kroki z Telefonu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.statusBox}>
              <Text style={styles.statusTitle}>Stan sensora w Twoim telefonie:</Text>
              <View style={styles.statusRow}>
                <Ionicons
                  name={isPedometerAvailable ? 'checkmark-circle' : 'close-circle'}
                  size={18}
                  color={isPedometerAvailable ? '#10B981' : '#EF4444'}
                />
                <Text style={styles.statusText}>
                  Czujnik krokomierza: {isPedometerAvailable ? 'Dostępny w urządzeniu' : 'Brak sprzętowego sensora'}
                </Text>
              </View>
              <View style={styles.statusRow}>
                <Ionicons
                  name={hasStepPermission ? 'checkmark-circle' : 'alert-circle'}
                  size={18}
                  color={hasStepPermission ? '#10B981' : '#F59E0B'}
                />
                <Text style={styles.statusText}>
                  Uprawnienie do aktywności: {hasStepPermission ? 'Przyznane (Kroki liczą się w tle)' : 'Wymaga aktywacji'}
                </Text>
              </View>
            </View>

            <Text style={styles.sectionHeading}>Jak aplikacja liczy kroki?</Text>
            <View style={styles.stepBlock}>
              <Text style={styles.stepNum}>1</Text>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Wbudowany czujnik sprzętowy</Text>
                <Text style={styles.stepDesc}>
                  FitTracker korzysta bezpośrednio ze sprzętowego detektora kroków (akcelerometru krokowego) w telefonie, dzięki czemu zlicza kroki od 00:00 bez obciążania baterii.
                </Text>
              </View>
            </View>

            <View style={styles.stepBlock}>
              <Text style={styles.stepNum}>2</Text>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Integracja z ekosystemami zdrowia</Text>
                <Text style={styles.stepDesc}>
                  Docelowo dane kroków mogą być agregowane z zegarków (np. Garmin, Galaxy Watch, Apple Watch) przez:
                </Text>
                <Text style={styles.bulletItem}>• <Text style={styles.bold}>Android:</Text> Google Health Connect</Text>
                <Text style={styles.bulletItem}>• <Text style={styles.bold}>iOS:</Text> Apple HealthKit</Text>
              </View>
            </View>

            {!hasStepPermission && onRequestPermission && (
              <CustomButton
                title="Włącz automatyczne zliczanie kroków"
                variant="primary"
                size="md"
                style={styles.permissionBtn}
                icon={<Ionicons name="shield-checkmark-outline" size={18} color="#FFF" />}
                onPress={() => {
                  onRequestPermission();
                  onClose();
                }}
              />
            )}
          </ScrollView>

          <CustomButton
            title="Zamknij"
            variant="secondary"
            size="md"
            onPress={onClose}
          />
        </View>
      </BlurView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxHeight: '85%',
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  closeBtn: {
    padding: 6,
  },
  contentScroll: {
    marginBottom: 16,
  },
  statusBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E5E7EB',
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statusText: {
    fontSize: 13,
    color: '#D1D5DB',
    flex: 1,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F9FAFB',
    marginBottom: 12,
  },
  stepBlock: {
    flexDirection: 'row',
    marginBottom: 14,
    gap: 12,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F3F4F6',
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 12,
    color: '#9CA3AF',
    lineHeight: 18,
  },
  bulletItem: {
    fontSize: 12,
    color: '#D1D5DB',
    marginTop: 3,
  },
  bold: {
    fontWeight: '700',
    color: '#FFF',
  },
  permissionBtn: {
    marginTop: 8,
    marginBottom: 10,
  },
});
