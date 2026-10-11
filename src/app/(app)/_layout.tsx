import React from 'react';
import { Tabs } from 'expo-router';
import { CustomTabBar } from '../../components/navigation/CustomTabBar';
import { useAuth } from '../../context/AuthContext';

export default function AppLayout() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ROLE_ADMIN');
  const isTrainer = user?.roles?.includes('ROLE_TRAINER');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props: any) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Treningi',
        }}
      />
      <Tabs.Screen
        name="plans"
        options={{
          title: 'Plany',
        }}
      />
      <Tabs.Screen
        name="trainers"
        options={{
          title: 'Trenerzy',
          href: (isAdmin || !isTrainer) ? undefined : null, // Trener nie widzi swoich trenerów, chyba że jest adminem
        }}
      />
      <Tabs.Screen
        name="trainees"
        options={{
          title: 'Podopieczni',
          href: (isAdmin || isTrainer) ? undefined : null, // Zwykły user nie widzi podopiecznych
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
        }}
      />
    </Tabs>
  );
}
