import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { C, F } from '../theme';
import { Field, PrimaryButton, OutlineButton } from '../atoms';
import { useAuth } from '../auth';

export default function LoginScreen({ onGoSignup }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !pass) {
      Alert.alert('Missing info', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), pass);
      // Auth state change will switch the screen automatically.
    } catch (e) {
      Alert.alert('Sign in failed', e.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        {/* Hero — dark espresso with subtle decorative orbs */}
        <View style={{ backgroundColor: C.espresso, paddingTop: 72, paddingBottom: 36, paddingHorizontal: 28, alignItems: 'center', overflow: 'hidden' }}>
          {/* Decorative orbs (subtle warm accents on dark blue) */}
          <View style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(200,120,60,0.12)' }} />
          <View style={{ position: 'absolute', bottom: -20, left: -20, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(200,120,60,0.08)' }} />

          <Text style={{ fontSize: 52, marginBottom: 10 }}>🍳</Text>
          <Text style={{ fontFamily: F.serif, color: C.cream, fontSize: 30, fontWeight: '700', letterSpacing: -0.5 }}>
            Cook Together
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 6, letterSpacing: 0.3 }}>
            Share recipes. Build memories.
          </Text>
        </View>

        {/* Form */}
        <View style={{ flex: 1, padding: 24, paddingTop: 32 }}>
          <Field label="Email" value={email} onChangeText={setEmail}
            placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" value={pass} onChangeText={setPass}
            placeholder="••••••••" secureTextEntry />
          <View style={{ alignItems: 'flex-end', marginTop: -10, marginBottom: 24 }}>
            <Text style={{ fontSize: 12, color: C.terra, fontWeight: '500' }}>Forgot password?</Text>
          </View>

          <PrimaryButton title={loading ? '...' : 'Sign In'} onPress={handleLogin} disabled={loading} />

          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 13, color: C.muted }}>
              Don't have an account?{' '}
              <Text style={{ color: C.terra, fontWeight: '600' }} onPress={onGoSignup}>Sign up</Text>
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 24 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
            <Text style={{ fontSize: 11, color: C.muted, marginHorizontal: 10, letterSpacing: 0.5 }}>OR</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
          </View>

          <OutlineButton title="Continue with Apple" icon="📱" />
          <View style={{ height: 10 }} />
          <OutlineButton title="Continue with Google" icon="🔵" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
