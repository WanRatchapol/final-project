import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import CustomInput from '../../components/ui/CustomInput';
import { addToQueue } from '../../services/syncEngine';
import { getIsOnline, subscribeToNetwork } from '../../services/networkService';

/**
 * Function 7.5: AddExpenseScreen — Offline-First Expense Adding
 *
 * When user submits the form:
 *   - If ONLINE: attempt immediate API call
 *   - If OFFLINE: save to AsyncStorage queue via addToQueue()
 *   - Trigger auto-sync when connection restores (via syncEngine)
 *   - Prevents duplicate sync via localId
 *
 * Function 7.2: Glassmorphism, animated inputs, LinearGradient button
 * Function 7.1: Event handling (validation + async submit)
 */
const CATEGORIES = ['food', 'transport', 'accommodation', 'activity', 'shopping', 'other'];

const AddExpenseScreen = ({ route, navigation }) => {
  const { tripId, tripMembers = [], tripCurrency = 'THB' } = route.params;

  const [form, setForm] = useState({
    title: '',
    amount: '',
    currency: tripCurrency,
    category: 'other',
    date: new Date().toISOString().split('T')[0],
    paidBy: tripMembers[0]?._id || '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [isOnline, setIsOnline] = useState(getIsOnline());

  useEffect(() => {
    const unsub = subscribeToNetwork((online) => setIsOnline(online));
    return unsub;
  }, []);

  const update = (field) => (val) => setForm((prev) => ({ ...prev, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.title) e.title = 'Title is required';
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0)
      e.amount = 'Enter a valid amount';
    if (!form.paidBy) e.paidBy = 'Select who paid';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitting(true);
    const payload = {
      ...form,
      amount: parseFloat(form.amount),
      amountInBaseCurrency: parseFloat(form.amount),
      splitType: 'equal',
      splits: tripMembers.map((m) => ({
        user: m._id,
        share: parseFloat(form.amount) / (tripMembers.length || 1),
        settled: false,
      })),
    };

    try {
      // Function 7.5: addToQueue handles online (immediate) or offline (queue)
      const { localId, status } = await addToQueue(payload, tripId);

      const wasQueued = status === 'pending';

      if (wasQueued) {
        Alert.alert(
          '📦 Saved Offline',
          'Your expense was saved locally and will sync automatically when you\'re back online.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        Alert.alert('✅ Added!', 'Expense saved successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save expense. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Offline indicator */}
          {!isOnline && (
            <View style={styles.offlineBadge}>
              <Ionicons name="cloud-offline-outline" size={14} color="#f59e0b" />
              <Text style={styles.offlineText}>Offline — will sync when connected</Text>
            </View>
          )}

          <GlassmorphismCard style={styles.card}>
            <CustomInput label="Expense Title" value={form.title} onChangeText={update('title')} placeholder="e.g. Hotel Nimman" error={errors.title} />
            <CustomInput label="Amount" value={form.amount} onChangeText={update('amount')} keyboardType="decimal-pad" placeholder="0.00" error={errors.amount} />

            {/* Category selector */}
            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setForm((prev) => ({ ...prev, category: cat }))}
                    style={[styles.catChip, form.category === cat && styles.catChipActive]}
                  >
                    <Text style={[styles.catText, form.category === cat && styles.catTextActive]}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Paid By */}
            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Paid By</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
                {tripMembers.map((m) => (
                  <TouchableOpacity
                    key={m._id}
                    onPress={() => setForm((prev) => ({ ...prev, paidBy: m._id }))}
                    style={[styles.catChip, form.paidBy === m._id && styles.catChipActive]}
                  >
                    <Text style={[styles.catText, form.paidBy === m._id && styles.catTextActive]}>
                      {m.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {errors.paidBy && <Text style={styles.error}>{errors.paidBy}</Text>}
            </View>

            <CustomInput label="Notes (optional)" value={form.notes} onChangeText={update('notes')} placeholder="Any details..." multiline numberOfLines={2} />
          </GlassmorphismCard>

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <LinearGradient colors={['#0ea5e9', '#6366f1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.submitGradient}>
              <Ionicons name={isOnline ? 'checkmark-circle' : 'cloud-upload-outline'} size={18} color="#fff" />
              <Text style={styles.submitText}>
                {submitting ? 'Saving...' : isOnline ? 'Save Expense' : 'Queue for Sync'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scroll: { padding: 16, gap: 16 },
  offlineBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(245,158,11,0.1)', padding: 10,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(245,158,11,0.2)',
    marginBottom: 4,
  },
  offlineText: { color: '#f59e0b', fontSize: 12, fontWeight: '500' },
  card: { borderRadius: 20 },
  fieldBlock: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.6)', marginBottom: 8 },
  catRow: { flexDirection: 'row' },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: 'rgba(14,165,233,0.2)',
    borderColor: 'rgba(14,165,233,0.4)',
  },
  catText: { fontSize: 13, color: 'rgba(255,255,255,0.45)' },
  catTextActive: { color: '#7dd3fc', fontWeight: '600' },
  error: { color: '#ef4444', fontSize: 11, marginTop: 4 },
  submitBtn: { borderRadius: 16, overflow: 'hidden' },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default AddExpenseScreen;
