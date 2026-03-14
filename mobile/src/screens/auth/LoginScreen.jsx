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
 * Function 7.1: Layout with Functional Component + TouchableOpacity events
 * Function 7.2: Glassmorphism card, LinearGradient background
 * Function 7.3: Navigates to Register screen
 */
const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const setAuth = useAuthStore((s) => s.setAuth);

  const validate = () => {
    const e = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      const { user, token } = res.data.data;
      setAuth(user, token);
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#020617', '#0f172a', '#020617']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoBox}>
                <Text style={styles.logoText}>✈</Text>
              </View>
              <Text style={styles.title}>FairShare</Text>
              <Text style={styles.subtitle}>Split trips. Not friendships.</Text>
            </View>

            {/* Form Card */}
            <GlassmorphismCard style={styles.card}>
              <Text style={styles.cardTitle}>Welcome back</Text>

              <CustomInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                placeholder="you@example.com"
                error={errors.email}
              />

              <CustomInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="••••••••"
                error={errors.password}
              />

              <TouchableOpacity
                style={[styles.loginBtn, loading && styles.btnDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#0ea5e9', '#6366f1']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkBtn}>
                <Text style={styles.linkText}>
                  Don't have an account? <Text style={styles.linkAccent}>Create one</Text>
                </Text>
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
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoBox: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: 'rgba(14,165,233,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  logoText: { fontSize: 32 },
  title: { fontSize: 32, fontWeight: '700', color: '#fff', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.4)', marginTop: 4 },
  card: { borderRadius: 24 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginBottom: 20 },
  loginBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  btnDisabled: { opacity: 0.6 },
  btnGradient: { paddingVertical: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  linkBtn: { alignItems: 'center', marginTop: 16 },
  linkText: { fontSize: 13, color: 'rgba(255,255,255,0.4)' },
  linkAccent: { color: '#0ea5e9', fontWeight: '600' },
});

export default LoginScreen;
