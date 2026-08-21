import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { CustomButton } from '../../../components/ui/CustomButton';
import { Snackbar } from '../../../components/ui/Snackbar';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { useMeasurements } from '../../../hooks/useMeasurements';
import MeasurementGroupCard from '../../../components/measurements/MeasurementGroupCard';
import MeasurementFormModal from '../../../components/measurements/MeasurementFormModal';
import { Measurement } from '../../../types/measurement';

export default function MeasurementsScreen() {
  const {
    bodyParts,
    isLoading,
    isSubmitting,
    measurementToDelete,
    setMeasurementToDelete,
    showSnackbar,
    setShowSnackbar,
    snackbarMessage,
    groupedMeasurements,
    executeDelete,
    saveMeasurement
  } = useMeasurements();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingMeasurement, setEditingMeasurement] = useState<Measurement | null>(null);

  const handleOpenAddModal = () => {
    setEditingMeasurement(null);
    setIsModalVisible(true);
  };

  const handleOpenEditModal = (measurement: Measurement) => {
    setEditingMeasurement(measurement);
    setIsModalVisible(true);
  };

  if (isLoading && groupedMeasurements.length === 0) {
    return (
      <GradientBackground>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {groupedMeasurements.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="body-outline" size={64} color="#4B5563" />
              <Text style={styles.emptyText}>Brak pomiarów.</Text>
              <Text style={styles.emptySubText}>Śledź swoje postępy dodając nowe wymiary partii ciała.</Text>
            </View>
          ) : (
            groupedMeasurements.map((group) => (
              <MeasurementGroupCard
                key={group.bodyPart.id}
                group={group}
                onEdit={handleOpenEditModal}
                onDelete={setMeasurementToDelete}
              />
            ))
          )}

          <CustomButton
            title="Dodaj pomiar"
            onPress={handleOpenAddModal}
            style={styles.addButton}
            icon={<Ionicons name="add" size={20} color="#FFF" />}
          />
        </ScrollView>
      </View>

      <MeasurementFormModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        bodyParts={bodyParts}
        editingMeasurement={editingMeasurement}
        onSave={saveMeasurement}
        isSubmitting={isSubmitting}
      />

      <ConfirmModal
        visible={measurementToDelete !== null}
        title="Usuń pomiar"
        message="Czy na pewno chcesz usunąć ten wpis? Tej operacji nie można cofnąć."
        confirmText="Usuń"
        cancelText="Anuluj"
        onConfirm={executeDelete}
        onCancel={() => setMeasurementToDelete(null)}
      />

      <Snackbar
        visible={showSnackbar}
        message={snackbarMessage}
        onHide={() => setShowSnackbar(false)}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    padding: 20,
    backgroundColor: 'rgba(31, 41, 55, 0.4)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(55, 65, 81, 0.4)',
  },
  emptyText: {
    color: '#F9FAFB',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  addButton: {
    marginTop: 16,
  },
});
