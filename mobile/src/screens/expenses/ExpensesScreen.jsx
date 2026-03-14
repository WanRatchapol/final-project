import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import NetworkBanner from '../../components/ui/NetworkBanner';
import apiClient from '../../api/apiClient';
import { getPendingCount } from '../../services/syncEngine';
import { subscribeToNetwork, getIsOnline } from '../../services/networkService';

/**
 * Function 7.1: FlatList rendering with activity states
 * Function 7.4: NetworkBanner + pending sync count
 * Function 7.5: Shows pending count from AsyncStorage queue
 */
const categoryIcon = {
  food: 'fast-food-outline', transport: 'car-outline',
  accommodation: 'bed-outline', activity: 'bicycle-outline',
  shopping: 'bag-outline', other: 'receipt-outline',
};

const ExpensesScreen = ({ route, navigation }) => {
  const { tripId, tripName, tripMembers = [], tripCurrency = 'THB' } = route.params;
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(getIsOnline());
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    fetchExpenses();
    updatePendingCount();
    const unsub = subscribeToNetwork(async (online) => {
      setIsOnline(online);
      await updatePendingCount();
    });
    return unsub;
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await apiClient.get(`/trips/${tripId}/expenses`);
      setExpenses(res.data.data?.expenses || []);
    } catch {}
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updatePendingCount = async () => {
    const count = await getPendingCount();
    setPendingCount(count);
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color="#0ea5e9" /></View>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <NetworkBanner isOnline={isOnline} pendingCount={pendingCount} />

      <FlatList
        data={expenses}
        keyExtractor={(item) => item._id || item.localId}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchExpenses(); }} tintColor="#0ea5e9" />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddExpense', { tripId, tripMembers, tripCurrency })}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle" size={20} color="#0ea5e9" />
            <Text style={styles.addBtnText}>Add Expense</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={40} color="rgba(255,255,255,0.15)" />
            <Text style={styles.emptyText}>No expenses yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlassmorphismCard style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconBox}>
                <Ionicons name={categoryIcon[item.category] || 'receipt-outline'} size={20} color="#0ea5e9" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.expenseTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.expenseMeta}>Paid by {item.paidBy?.name || 'Unknown'}</Text>
              </View>
              <View style={styles.amountBox}>
                <Text style={styles.amount}>
                  {item.currency} {item.amount?.toLocaleString()}
                </Text>
                {item.splits?.length > 0 && (
                  <Text style={styles.splitCount}>{item.splits.length} split</Text>
                )}
              </View>
            </View>
          </GlassmorphismCard>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a' },
  list: { padding: 16, gap: 10 },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: 'rgba(14,165,233,0.1)',
    borderRadius: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(14,165,233,0.2)',
    marginBottom: 12,
  },
  addBtnText: { color: '#0ea5e9', fontWeight: '600', fontSize: 15 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: 'rgba(255,255,255,0.3)', marginTop: 12, fontSize: 14 },
  card: { borderRadius: 16 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(14,165,233,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  expenseTitle: { fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 2 },
  expenseMeta: { fontSize: 12, color: 'rgba(255,255,255,0.4)' },
  amountBox: { alignItems: 'flex-end' },
  amount: { fontSize: 14, fontWeight: '700', color: '#fff' },
  splitCount: { fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 2 },
});

export default ExpensesScreen;
