import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { GradientBackground } from '../../../components/ui/GradientBackground';
import { Card } from '../../../components/ui/Card';
import apiClient from '../../../api/client';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const displayName = (user?.name && user?.surrname)
    ? `${user.name} ${user.surrname}`
    : (user?.firstName && user?.lastName) 
      ? `${user.firstName} ${user.lastName}`
      : user?.email || 'Użytkownik';

  // Construct avatar URL
  const avatarUrl = user?.profilePicture 
    ? (user.profilePicture.startsWith('http') 
        ? user.profilePicture 
        : `${apiClient.defaults.baseURL?.replace('/api', '')}/uploads/avatars/${user.profilePicture}`)
    : null;

  const roleText = user?.roles?.includes('ROLE_ADMIN') 
    ? 'Administrator'
    : user?.roles?.includes('ROLE_TRAINER') 
      ? 'Trener' 
      : 'Podopieczny';

  const menuItems = [
    {
      icon: 'person-outline',
      title: 'Edytuj Profil',
      subtitle: 'Zmień dane osobowe',
      route: '/profile/edit',
    },
    {
      icon: 'target',
      title: 'Moje Cele',
      subtitle: 'Zarządzaj celami treningowymi',
      route: '/profile/goals',
    },
    {
      icon: 'bar-chart-outline',
      title: 'Pomiary',
      subtitle: 'Śledź postępy sylwetki',
      route: '/profile/measurements',
    },
  ];

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header section */}
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={40} color="#9CA3AF" />
                </View>
              )}
            </View>
            <Text style={styles.name}>{displayName}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{roleText}</Text>
            </View>
          </View>

          {/* Menu Section */}
          <View style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.menuItem} 
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <Card style={styles.menuCard}>
                  <View style={styles.menuItemContent}>
                    <View style={styles.iconContainer}>
                      <Ionicons name={item.icon as any} size={24} color="#3B82F6" />
                    </View>
                    <View style={styles.menuItemTexts}>
                      <Text style={styles.menuItemTitle}>{item.title}</Text>
                      <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={logout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Wyloguj się</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120, // Zwiększono, by nie chowało się pod dolnym menu
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  avatarContainer: {
    marginBottom: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#374151',
  },
  name: {
    color: '#F9FAFB',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.5)',
  },
  roleText: {
    color: '#60A5FA',
    fontSize: 14,
    fontWeight: '600',
  },
  menuContainer: {
    marginBottom: 30,
  },
  menuItem: {
    marginBottom: 12,
  },
  menuCard: {
    padding: 16,
    backgroundColor: 'rgba(31, 41, 55, 0.7)',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuItemTexts: {
    flex: 1,
  },
  menuItemTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  menuItemSubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
