import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '../ui/Card';
import { CustomButton } from '../ui/CustomButton';
import { Badge } from '../ui/Badge';
import apiClient from '../../api/client';
import { Connection } from '../../types/connection';

interface Props {
  item: Connection;
  role: 'trainer' | 'trainee'; // the role of the user being displayed
}

export default function ConnectionCard({ item, role }: Props) {
  const router = useRouter();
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

  const statusVariant =
    item.status === 'ACCEPTED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'danger';
  const statusLabel =
    item.status === 'ACCEPTED' ? 'Aktywny' : item.status === 'PENDING' ? 'Oczekujący' : 'Odrzucony';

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
        <Badge variant={statusVariant} size="sm" label={statusLabel} />
      </View>
      
      {role === 'trainer' && item.isMain && (
        <View style={styles.mainBadgeWrapper}>
          <Badge
            variant="warning"
            size="sm"
            icon={<Ionicons name="star" size={13} color="#F59E0B" />}
            label="Główny trener"
          />
        </View>
      )}

      {role === 'trainee' && item.status === 'ACCEPTED' && (
        <CustomButton
          variant="outline"
          size="sm"
          icon={<Ionicons name="calendar-outline" size={15} color="#3B82F6" />}
          iconPosition="left"
          title="Ułóż plan treningowy dla podopiecznego"
          onPress={() =>
            router.push({
              pathname: '/plans/new',
              params: { traineeId: item.trainee.id.toString() },
            } as any)
          }
          style={{ marginTop: 12 }}
        />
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
  mainBadgeWrapper: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
});
