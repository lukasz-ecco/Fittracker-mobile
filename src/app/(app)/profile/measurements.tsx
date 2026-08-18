import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MeasurementsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Pomiary</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Gray 900
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#F9FAFB', // Gray 50
    fontSize: 24,
    fontWeight: 'bold',
  },
});
