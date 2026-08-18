import React from 'react';
import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack>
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
