import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import apiClient from '../../api/apiClient';

/**
 * Function 4.5: Surfaces MongoDB Aggregation Pipeline settlement result
 * Function 7.4: Promise.allSettled parallel loading + partial failure + AsyncStorage cache
 */
const SettlementScreen = ({ route }) => {
  const { tripId } = route.params || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      // Function 7.4 C1: Parallel requests with allSettled for partial failure tolerance
      const [settlementResult, summaryResult] = await Promise.allSettled([
        apiClient.get(`/trips/${tripId}/settlement`),
        apiClient.get(`/trips/${tripId}/settlement/summary`),
      ]);

      // Function 7.4 C2: Partial Failure Handling — each result checked independently
      const settlement = settlementResult.status === 'fulfilled'
        ? settlementResult.value.data.data
        : null;
      const memberSummary = summaryResult.status === 'fulfilled'
        ? summaryResult.value.data.data.memberSummary || []
        : [];

      if (settlementResult.status === 'rejected') {
        console.warn('[Settlement] Settlement fetch failed:', settlementResult.reason?.message);
      }
      if (summaryResult.status === 'rejected') {
        console.warn('[Settlement] Summary fetch failed:', summaryResult.reason?.message);
      }

      // Function 7.4 C3: Cache data for offline access
      if (settlement || memberSummary.length) {
        const cachePayload = { settlement, memberSummary, cachedAt: Date.now() };
        await AsyncStorage.setItem(`settlement_cache_${tripId}`, JSON.stringify(cachePayload));
      }

      setData({ settlement, memberSummary });
    } catch (err) {
      console.error('[Settlement] fetch error', err.message);
      // Function 7.4 C3: Fallback to cached data when fully offline
      await loadFromCache();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Function 7.4 C3: Load cached data with TTL (30 minutes)
  const CACHE_TTL = 30 * 60 * 1000;
  const loadFromCache = async () => {
    try {
      const raw = await AsyncStorage.getItem(`settlement_cache_${tripId}`);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Date.now() - cached.cachedAt < CACHE_TTL) {
          setData({ settlement: cached.settlement, memberSummary: cached.memberSummary, isCached: true });
        }
      }
    } catch { /* ignore */ }
  };

  useEffect(() => { if (tripId) fetchData(); else setLoading(false); }, [tripId]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color="#0ea5e9" /></View>;
  }

  if (!tripId) {
    return (
      <View style={styles.center}>
        <Ionicons name="wallet-outline" size={48} color="rgba(255,255,255,0.15)" />
        <Text style={{ color: 'rgba(255,255,255,0.4)', marginTop: 16, textAlign: 'center', fontSize: 14 }}>
          Select a trip first to view settlement
        </Text>
      </View>
    );
  }

  const transactions = data?.settlement?.transactions || [];
  const currency = data?.settlement?.currency || '';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#0ea5e9" />}
      >
        {/* Function 7.4 C3: Cached Data label when showing stale data */}
        {data?.isCached && (
          <View style={styles.cachedBadge}>
            <Ionicons name="time-outline" size={13} color="#f59e0b" />
            <Text style={styles.cachedText}>Showing cached data</Text>
          </View>
        )}

        {/* Summary */}
        <View style={styles.statsRow}>
          {[
            { label: 'Total Spent', value: `${currency} ${(data?.settlement?.summary?.totalAmount || 0).toLocaleString()}` },
            { label: 'Transfers', value: transactions.length },
          ].map(({ label, value }) => (
            <GlassmorphismCard key={label} style={styles.statCard}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{value}</Text>
            </GlassmorphismCard>
          ))}
        </View>

        {/* Transactions */}
        <Text style={styles.sectionTitle}>💸 Who Owes Whom</Text>

        {transactions.length === 0 ? (
          <GlassmorphismCard style={styles.allGoodCard}>
            <Text style={styles.allGoodIcon}>✅</Text>
            <Text style={styles.allGoodText}>All settled up!</Text>
          </GlassmorphismCard>
        ) : (
          transactions.map((tx, i) => {
            const summary = data.memberSummary || [];
            const from = summary.find((m) => m.userId?.toString() === tx.from?.toString());
            const to = summary.find((m) => m.userId?.toString() === tx.to?.toString());
            return (
              <GlassmorphismCard key={i} style={styles.txCard}>
                <View style={styles.txRow}>
                  <View style={styles.txParty}>
                    <View style={[styles.txAvatar, { backgroundColor: 'rgba(239,68,68,0.2)' }]}>
                      <Text style={[styles.txAvatarText, { color: '#ef4444' }]}>
                        {from?.name?.charAt(0) || '?'}
                      </Text>
                    </View>
                    <Text style={styles.txName}>{from?.name || 'Unknown'}</Text>
                  </View>

                  <View style={styles.txMiddle}>
                    <Text style={styles.txAmount}>{currency} {tx.amount?.toLocaleString()}</Text>
                    <Ionicons name="arrow-forward" size={16} color="#ef4444" />
                  </View>

                  <View style={styles.txParty}>
                    <View style={[styles.txAvatar, { backgroundColor: 'rgba(34,197,94,0.2)' }]}>
                      <Text style={[styles.txAvatarText, { color: '#22c55e' }]}>
                        {to?.name?.charAt(0) || '?'}
                      </Text>
                    </View>
                    <Text style={styles.txName}>{to?.name || 'Unknown'}</Text>
                  </View>
                </View>
              </GlassmorphismCard>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a' },
  scroll: { padding: 16, gap: 12 },
  cachedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(245,158,11,0.1)', padding: 8,
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)',
  },
  cachedText: { color: '#f59e0b', fontSize: 12, fontWeight: '500' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, borderRadius: 16 },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: '#fff' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginTop: 4 },
  allGoodCard: { borderRadius: 16, alignItems: 'center', paddingVertical: 24 },
  allGoodIcon: { fontSize: 36, marginBottom: 8 },
  allGoodText: { fontSize: 16, fontWeight: '600', color: '#22c55e' },
  txCard: { borderRadius: 16 },
  txRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  txParty: { alignItems: 'center', width: 70 },
  txAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  txAvatarText: { fontWeight: '700', fontSize: 16 },
  txName: { fontSize: 11, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
  txMiddle: { flex: 1, alignItems: 'center' },
  txAmount: { fontSize: 14, fontWeight: '700', color: '#ef4444', marginBottom: 2 },
});

export default SettlementScreen;
