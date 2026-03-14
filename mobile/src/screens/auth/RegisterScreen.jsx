import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import CustomInput from '../../components/ui/CustomInput';
import GlassmorphismCard from '../../components/ui/GlassmorphismCard';
import apiClient from '../../api/apiClient';

/**
 * Function 7.1: Functional Component, event handling
 * Function 7.2: Glassmorphism, gradient button
 * Function 7.3: Navigate on success
 */
const RegisterScreen = ({ navigation }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const update = (field) => (val) => setForm((prev) => ({ ...prev, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/register', form);
      setAuth(res.data.data.user, res.data.data.token);
    } catch (err) {
      Alert.alert('Register Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#020617', '#0f172a', '#020617']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Join FairShare today</Text>
            </View>
            <GlassmorphismCard style={styles.card}>
              <CustomInput label="Full Name" value={form.name} onChangeText={update('name')} placeholder="John Doe" error={errors.name} />
              <CustomInput label="Email" value={form.email} onChangeText={update('email')} keyboardType="email-address" placeholder="you@example.com" error={errors.email} />
              <CustomInput label="Password" value={form.password} onChangeText={update('password')} secureTextEntry placeholder="Min 8 characters" error={errors.password} />

              <TouchableOpacity style={[styles.btn, loading && { opacity: 0.6 }]} onPress={handleRegister} disabled={loading} activeOpacity={0.8}>
                <LinearGradient colors={['#0ea5e9', '#6366f1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnInner}>
                  <Text style={styles.btnText}>{loading ? 'Creating...' : 'Create Account'}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
                <Text style={styles.linkText}>Already have an account? <Text style={styles.linkAccent}>Sign in</Text></Text>
              </TouchableOpacity>
            </GlassmorphismCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 28 },
  title: { fontSize: 28, fontWeight: '700', color: '#fff' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.4)', marginTop: 4 },
  card: { borderRadius: 24 },
  btn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  btnInner: { paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { alignItems: 'center', marginTop: 16 },
  linkText: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  linkAccent: { color: '#0ea5e9', fontWeight: '600' },
});

export default RegisterScreen;
