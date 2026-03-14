import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import apiClient from '../../api/apiClient';

/**
 * Function 7.3: Route params (tripId, tripName) from navigation
 */
const TripDetailScreen = ({ route, navigation }) => {
  const { tripId, tripName } = route.params;
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get(`/trips/${tripId}`)
      .then((res) => setTrip(res.data.data.trip))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [tripId]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color="#0ea5e9" /></View>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header card */}
        <GlassmorphismCard style={styles.headerCard}>
          <Text style={styles.tripName}>{trip?.name}</Text>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.4)" />
            <Text style={styles.meta}>{trip?.destination}</Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.4)" />
            <Text style={styles.meta}>
              {trip?.startDate?.split('T')[0]} — {trip?.endDate?.split('T')[0]}
            </Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="people-outline" size={14} color="rgba(255,255,255,0.4)" />
            <Text style={styles.meta}>{trip?.members?.length || 0} members · {trip?.baseCurrency}</Text>
          </View>
        </GlassmorphismCard>

        {/* Actions */}
        <View style={styles.actionsGrid}>
          <ActionCard
            icon="receipt-outline"
            label="View Expenses"
            color="#0ea5e9"
            onPress={() => navigation.navigate('Expenses', { tripId, tripName: trip?.name, tripMembers: trip?.members || [], tripCurrency: trip?.baseCurrency || 'THB' })}
          />
          <ActionCard
            icon="add-circle-outline"
            label="Add Expense"
            color="#22c55e"
            onPress={() => navigation.navigate('AddExpense', { tripId, tripMembers: trip?.members || [], tripCurrency: trip?.baseCurrency || 'THB' })}
          />
          <ActionCard
            icon="wallet-outline"
            label="Settlement"
            color="#6366f1"
            onPress={() => navigation.navigate('SettlementTab', { screen: 'Settlement', params: { tripId } })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const ActionCard = ({ icon, label, color, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={{ flex: 1 }}>
    <GlassmorphismCard style={styles.actionCard}>
      <View style={[styles.actionIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </GlassmorphismCard>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a' },
  scroll: { padding: 16, gap: 16 },
  headerCard: { borderRadius: 20, marginBottom: 4 },
  tripName: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 },
  meta: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },
  actionsGrid: { flexDirection: 'row', gap: 10 },
  actionCard: { borderRadius: 18, alignItems: 'center', paddingVertical: 20 },
  actionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
});

export default TripDetailScreen;
