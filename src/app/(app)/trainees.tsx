import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GradientBackground } from '../../components/ui/GradientBackground';
import { CustomButton } from '../../components/ui/CustomButton';
import ConnectionCard from '../../components/connections/ConnectionCard';
import { useConnections } from '../../hooks/useConnections';

export default function TraineesScreen() {
  const { connectionsList, isLoading, error, execute } = useConnections('trainer'); // We act as trainer to fetch our trainees

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Twoi Podopieczni</Text>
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
            renderItem={({ item }) => <ConnectionCard item={item} role="trainee" />}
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
              Wyślij zaproszenie do swoich podopiecznych, aby rozpocząć współpracę.
            </Text>
          </View>
        )}
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
});
