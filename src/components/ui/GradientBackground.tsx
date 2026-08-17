import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function GradientBackground({ children, style }: GradientBackgroundProps) {
  return (
    <LinearGradient
      colors={['#111827', '#1F2937', '#111827']} // Gray 900 -> Gray 800 -> Gray 900
      style={[styles.container, style]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Opcjonalny glow z boku */}
      <LinearGradient
        colors={['rgba(59, 130, 246, 0.15)', 'transparent']} // Subtelny Blue-500 glow
        style={styles.glowTopRight}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.1)', 'transparent']} // Subtelny Violet-500 glow
        style={styles.glowBottomLeft}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
      />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  glowTopRight: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  glowBottomLeft: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  }
});
