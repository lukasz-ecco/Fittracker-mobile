import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { BlurView } from 'expo-blur';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  blurIntensity?: number;
}

export function Card({ children, blurIntensity = 15, style, ...rest }: CardProps) {
  return (
    <View style={[styles.cardContainer, style]} {...rest}>
      <BlurView intensity={blurIntensity} tint="dark" style={styles.blurView}>
        <View style={styles.content}>
          {children}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 8,
  },
  blurView: {
    flex: 1,
    backgroundColor: 'rgba(31, 41, 55, 0.4)', // Gray 800 with low opacity
  },
  content: {
    padding: 20,
  }
});
