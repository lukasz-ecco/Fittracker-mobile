import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { Card } from '../../components/ui/Card';
import { CustomButton } from '../../components/ui/CustomButton';
import { useApi } from '../../hooks/useApi';
import apiClient from '../../api/client';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

export interface UserDTO {
  id: number;
  email: string;
  roles: string[];
  name?: string;
  surrname?: string;
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
}

export interface Connection {
  id: number;
  trainer: UserDTO;
  trainee: UserDTO;
  status: string; // 'PENDING', 'ACCEPTED', 'REJECTED'
  isMain: boolean;
  createdAt: string;
}

export default function TrainersScreen() {
  const { user } = useAuth(); // AuthContext to get current user details
  const { data: connections, isLoading, error, execute } = useApi<Connection[]>('/connections?as=trainee', 'GET');
  
  useEffect(() => {
    execute();
  }, [execute]);

  // Handle potential API Platform collection format if not directly returning an array
  const connectionsList: Connection[] = Array.isArray(connections) 
    ? connections 
    : (connections as any)?.['hydra:member'] || (connections as any)?.member || [];

  // Dla ekranu trenerów, wyświetlamy trenera (bo my jesteśmy podopiecznym)
  const renderConnectionItem = ({ item }: { item: Connection }) => {
    const displayUser = item.trainer;
    const displayName = (displayUser?.name && displayUser?.surrname)
      ? `${displayUser.name} ${displayUser.surrname}`
      : (displayUser?.firstName && displayUser?.lastName) 
        ? `${displayUser.firstName} ${displayUser.lastName}`
        : displayUser?.email;

    const avatarUrl = displayUser?.profilePicture 
      ? (displayUser.profilePicture.startsWith('http') 
          ? displayUser.profilePicture 
          : `${apiClient.defaults.baseURL?.replace('/api', '')}/uploads/avatars/${displayUser.profilePicture}`)
      : null;

    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              {avatarUrl ? (
                <Image 
                  source={{ uri: avatarUrl }} 
                  style={{ width: 48, height: 48, borderRadius: 24 }} 
                />
              ) : (
                <Ionicons name="person" size={24} color="#60A5FA" />
              )}
            </View>
            <View>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userRole}>Trener</Text>
            </View>
          </View>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {item.status === 'ACCEPTED' ? 'Aktywny' : item.status === 'PENDING' ? 'Oczekujący' : 'Odrzucony'}
            </Text>
          </View>
        </View>
        
        {item.isMain && (
          <View style={styles.mainBadge}>
            <Ionicons name="star" size={14} color="#F59E0B" />
            <Text style={styles.mainText}>Główny trener</Text>
          </View>
        )}
      </Card>
    );
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Twoi Trenerzy</Text>
        </View>

        {isLoading && connectionsList.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <CustomButton title="Spróbuj ponownie" onPress={() => execute()} style={{ marginTop: 16 }} />
          </View>
        ) : connectionsList.length > 0 ? (
          <FlatList
            data={connectionsList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderConnectionItem}
            contentContainerStyle={styles.listContent}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            refreshing={isLoading}
            onRefresh={() => execute()}
          />
        ) : (
          <View style={styles.centerContainer}>
            <Ionicons name="people" size={64} color="#4B5563" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyText}>Brak kontaktów w sieci.</Text>
            <Text style={styles.emptySubtext}>
              Poczekaj, aż Twój trener wyśle Ci zaproszenie.
            </Text>
          </View>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  title: {
    color: '#F9FAFB',
    fontSize: 28,
    fontWeight: 'bold',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    textAlign: 'center',
  },
  emptyText: {
    color: '#F3F4F6',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#9CA3AF',
    fontSize: 14,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Margines na dolny pasek nawigacji
  },
  card: {
    marginBottom: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '600',
  },
  userRole: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)', // Emerald tint (for ACCEPTED normally)
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusText: {
    color: '#10B981', // Emerald 500
    fontSize: 12,
    fontWeight: '600',
  },
  mainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  mainText: {
    color: '#F59E0B', // Amber 500
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});
