import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../ui/Card';
import apiClient from '../../api/client';
import { Connection } from '../../types/connection';

interface Props {
  item: Connection;
  role: 'trainer' | 'trainee'; // the role of the user being displayed
}

export default function ConnectionCard({ item, role }: Props) {
  const displayUser = role === 'trainer' ? item.trainer : item.trainee;
  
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
            <Text style={styles.userRole}>{role === 'trainer' ? 'Trener' : 'Podopieczny'}</Text>
          </View>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {item.status === 'ACCEPTED' ? 'Aktywny' : item.status === 'PENDING' ? 'Oczekujący' : 'Odrzucony'}
          </Text>
        </View>
      </View>
      
      {role === 'trainer' && item.isMain && (
        <View style={styles.mainBadge}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text style={styles.mainText}>Główny trener</Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  statusText: {
    color: '#10B981',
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
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});
