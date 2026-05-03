import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!email || !password) return Alert.alert('Missing fields', 'Enter email and password.');
    if (password.length < 6) return Alert.alert('Weak password', 'Password must be at least 6 characters.');

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setLoading(false);
      return Alert.alert('Sign up failed', error.message);
    }

    if (data.user) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        username: username || null,
        xp_total: 0,
        streak_current: 0,
        streak_best: 0,
        last_read_date: null,
      });
    }

    setLoading(false);

    // If email confirmation enabled, user.identities is empty — show check email message
    const needsConfirmation = data.user && data.user.identities?.length === 0;
    if (needsConfirmation) {
      Alert.alert(
        'Check your email 📬',
        `Confirmation link sent to ${email}. Click it, then sign in.`,
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
      return;
    }

    Alert.alert('Welcome to Hussle! 🎉', 'Account created. Start saving posts!', [
      { text: 'Let\'s go!', onPress: () => router.replace('/(tabs)') },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <Text style={styles.logo}>📖</Text>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join Hussle and stop ignoring your saved posts.</Text>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Username (optional)"
              placeholderTextColor={Colors.textMuted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={Colors.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password (min 6 chars)"
              placeholderTextColor={Colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Pressable
              style={[styles.btn, (!email || !password) && styles.btnDisabled]}
              onPress={handleSignup}
              disabled={loading || !email || !password}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Create Account</Text>
              )}
            </Pressable>

            <Pressable onPress={() => router.back()} style={styles.linkBtn}>
              <Text style={styles.linkText}>Already have an account? Sign in →</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  logo: { fontSize: 56 },
  title: { ...Typography.h2, color: Colors.text },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg, textAlign: 'center' },
  form: { width: '100%', gap: Spacing.sm },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    ...Typography.body,
  },
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
  linkBtn: { alignItems: 'center', padding: Spacing.sm },
  linkText: { ...Typography.bodySmall, color: Colors.primaryLight },
});
