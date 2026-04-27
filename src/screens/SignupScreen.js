import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { C, F } from '../theme';
import { Field, PrimaryButton, BackButton } from '../atoms';
import { useAuth } from '../auth';

export default function SignupScreen({ onBack }) {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!name.trim() || !email.trim() || !pass) {
      Alert.alert('Missing info', 'Please fill in your name, email, and password.');
      return;
    }
    if (pass.length < 6) {
      Alert.alert('Password too short', 'Use at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp(email.trim(), pass, name.trim());
      Alert.alert(
        'Check your email',
        'We sent you a confirmation link. Tap it, then come back here and sign in.',
        [{ text: 'OK', onPress: onBack }]
      );
    } catch (e) {
      Alert.alert('Sign up failed', e.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
          <BackButton onPress={onBack} color={C.espresso} />
          <View style={{ marginLeft: 12 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, fontWeight: '700', color: C.espresso }}>Create account</Text>
            <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Join your friends in the kitchen</Text>
          </View>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 24, paddingBottom: 32 }}>
          <Field label="Your name" value={name} onChangeText={setName} placeholder="Sarah" />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com"
            keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" value={pass} onChangeText={setPass} placeholder="••••••••" secureTextEntry />

          {/* Privacy reminder — soft blue tint matching the new design */}
          <View style={{ backgroundColor: C.successBg, borderRadius: 12, padding: 14, marginBottom: 24, flexDirection: 'row' }}>
            <Text style={{ fontSize: 16, marginRight: 10 }}>🌿</Text>
            <Text style={{ flex: 1, fontSize: 12, color: C.successText, lineHeight: 18 }}>
              Your recipes are private until you share a cookbook with someone.
            </Text>
          </View>

          <PrimaryButton title={loading ? '...' : 'Create Account'} onPress={handle} disabled={loading} />

          <Text style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: C.muted, lineHeight: 18 }}>
            By signing up you agree to our <Text style={{ color: C.terra }}>Terms</Text> and{' '}
            <Text style={{ color: C.terra }}>Privacy Policy</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
