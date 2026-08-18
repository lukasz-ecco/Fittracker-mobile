import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GoalsScreen() {
  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <Text style={styles.text}>Moje Cele (Wkrótce)</Text>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
