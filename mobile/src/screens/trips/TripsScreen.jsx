import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator,
  RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import NetworkBanner from '../../components/ui/NetworkBanner';
import apiClient from '../../api/apiClient';
import { subscribeToNetwork, getIsOnline } from '../../services/networkService';

/**
 * Function 7.1: FlatList with RefreshControl, ActivityIndicator
 * Function 7.2: Glassmorphism trip cards
 * Function 7.3: Navigate to TripDetail with params
 * Function 7.4: NetworkBanner reflects offline status
 */
const statusColor = { planning: '#f59e0b', active: '#22c55e', completed: '#0ea5e9' };

const TripsScreen = ({ navigation }) => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(getIsOnline());

  useEffect(() => {
    fetchTrips();
    const unsub = subscribeToNetwork((online) => setIsOnline(online));
    return unsub;
  }, []);

  const fetchTrips = async () => {
    try {
      const res = await apiClient.get('/trips');
      setTrips(res.data.data?.trips || []);
    } catch (err) {
      if (!getIsOnline()) {
        Alert.alert('Offline', 'Using cached data. Some features may be limited.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrips();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <NetworkBanner isOnline={isOnline} />

      <FlatList
        data={trips}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0ea5e9" />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="airplane-outline" size={48} color="rgba(255,255,255,0.15)" />
            <Text style={styles.emptyText}>No trips yet{'\n'}Plan your first adventure!</Text>
          </View>
        }
        renderItem={({ item: trip }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('TripDetail', { tripId: trip._id, tripName: trip.name })}
            activeOpacity={0.75}
          >
            <GlassmorphismCard style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.tripName} numberOfLines={1}>{trip.name}</Text>
                <View style={[styles.statusPill, { backgroundColor: `${statusColor[trip.status]}20` }]}>
                  <Text style={[styles.statusText, { color: statusColor[trip.status] }]}>{trip.status}</Text>
                </View>
              </View>
              <View style={styles.row}>
                <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.35)" />
                <Text style={styles.meta}>{trip.destination}</Text>
              </View>
              <View style={styles.row}>
                <Ionicons name="people-outline" size={13} color="rgba(255,255,255,0.35)" />
                <Text style={styles.meta}>{trip.members?.length || 0} members</Text>
              </View>
              <View style={styles.cardFooter}>
                {trip.tags?.slice(0, 3).map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </GlassmorphismCard>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a' },
  list: { padding: 16, gap: 12 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', marginTop: 16, fontSize: 14, lineHeight: 22 },
  card: { borderRadius: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tripName: { fontSize: 16, fontWeight: '600', color: '#fff', flex: 1, marginRight: 8 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  meta: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { backgroundColor: 'rgba(14,165,233,0.15)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tagText: { fontSize: 11, color: '#7dd3fc' },
});

export default TripsScreen;
