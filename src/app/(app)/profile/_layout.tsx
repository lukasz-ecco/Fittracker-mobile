import React from 'react';
import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#111827', // Gray 900
        },
        headerTintColor: '#F9FAFB', // Gray 50
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          headerShown: false,
          title: 'Profil' 
        }} 
      />
      <Stack.Screen 
        name="measurements" 
        options={{ 
          title: 'Pomiary',
          headerBackTitle: 'Wróć'
        }} 
      />
      <Stack.Screen 
        name="goals" 
        options={{ 
          title: 'Moje Cele',
          headerBackTitle: 'Wróć'
        }} 
      />
      <Stack.Screen 
        name="edit" 
        options={{ 
          title: 'Edytuj Profil',
          headerBackTitle: 'Wróć'
        }} 
      />
    </Stack>
  );
}
