import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { CustomButton } from '../ui/CustomButton';

interface PhoneStepsModalProps {
  visible: boolean;
  onClose: () => void;
  onRequestPermission?: () => void;
  onSetManualSteps?: (count: number) => void;
  currentSteps?: number;
  isPedometerAvailable: boolean;
  hasStepPermission: boolean;
}

export const PhoneStepsModal: React.FC<PhoneStepsModalProps> = ({
  visible,
  onClose,
  onRequestPermission,
  onSetManualSteps,
  currentSteps = 0,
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
            <Text style={styles.title}>Licznik Kroków z Telefonu</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.statusBox}>
              <Text style={styles.statusTitle}>Stan sensora w urządzeniu:</Text>
              <View style={styles.statusRow}>
                <Ionicons
                  name={isPedometerAvailable ? 'checkmark-circle' : 'alert-circle'}
                  size={18}
                  color={isPedometerAvailable ? '#10B981' : '#F59E0B'}
                />
                <Text style={styles.statusText}>
                  Czujnik krokomierza: {isPedometerAvailable ? 'Dostępny sprzętowo' : 'Niedostępny (Emulator Android PC)'}
                </Text>
              </View>
              <View style={styles.statusRow}>
                <Ionicons
                  name={hasStepPermission ? 'checkmark-circle' : 'close-circle'}
                  size={18}
                  color={hasStepPermission ? '#10B981' : '#EF4444'}
                />
                <Text style={styles.statusText}>
                  Uprawnienie do aktywności: {hasStepPermission ? 'Przyznane w systemie' : 'Wymaga aktywacji'}
                </Text>
              </View>
            </View>

            {/* Sekcja testowa / symulacja dla emulatora */}
            <View style={styles.simulationCard}>
              <View style={styles.simulationHeader}>
                <Ionicons name="hardware-chip-outline" size={18} color="#60A5FA" />
                <Text style={styles.simulationTitle}>Test kroków w emulatorze</Text>
              </View>
              <Text style={styles.simulationDesc}>
                Emulatory Androida na PC nie posiadają fizycznego czujnika kroków (akcelerometr krokowy jest na prawdziwym telefonie). Wybierz wartość, aby przetestować działanie paska celu, spalonych kalorii i kilometrów:
              </Text>
              <View style={styles.simButtonsRow}>
                <TouchableOpacity
                  style={styles.simBtn}
                  onPress={() => onSetManualSteps?.(currentSteps + 1000)}
                >
                  <Text style={styles.simBtnText}>+1 000</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.simBtn}
                  onPress={() => onSetManualSteps?.(currentSteps + 3500)}
                >
                  <Text style={styles.simBtnText}>+3 500</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.simBtn, styles.simBtnHighlight]}
                  onPress={() => onSetManualSteps?.(10000)}
                >
                  <Text style={styles.simBtnTextHighlight}>10k (Cel!)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.simBtn, styles.simBtnReset]}
                  onPress={() => onSetManualSteps?.(0)}
                >
                  <Text style={styles.simBtnTextReset}>Reset</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.sectionHeading}>Jak aplikacja liczy kroki na telefonie?</Text>
            <View style={styles.stepBlock}>
              <Text style={styles.stepNum}>1</Text>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Wbudowany czujnik sprzętowy</Text>
                <Text style={styles.stepDesc}>
                  Na fizycznym smartfonie FitTracker korzysta bezpośrednio ze sprzętowego akcelerometru krokowego, zliczając kroki od godziny 00:00 bez zużywania baterii.
                </Text>
              </View>
            </View>

            <View style={styles.stepBlock}>
              <Text style={styles.stepNum}>2</Text>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Integracja z ekosystemami zdrowia</Text>
                <Text style={styles.stepDesc}>
                  Dane kroków mogą być agregowane także ze smartwatchy (Garmin, Apple Watch, Galaxy Watch) przez:
                </Text>
                <Text style={styles.bulletItem}>• <Text style={styles.bold}>Android:</Text> Google Health Connect</Text>
                <Text style={styles.bulletItem}>• <Text style={styles.bold}>iOS:</Text> Apple HealthKit</Text>
              </View>
            </View>

            {isPedometerAvailable && !hasStepPermission && onRequestPermission && (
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
    marginBottom: 14,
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
  simulationCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.25)',
  },
  simulationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  simulationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#93C5FD',
  },
  simulationDesc: {
    fontSize: 12,
    color: '#D1D5DB',
    lineHeight: 18,
    marginBottom: 12,
  },
  simButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  simBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simBtnHighlight: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  simBtnReset: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  simBtnText: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
  },
  simBtnTextHighlight: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '700',
  },
  simBtnTextReset: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: '600',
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
