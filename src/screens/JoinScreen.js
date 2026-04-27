import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { C, F } from '../theme';
import { Field, PrimaryButton, BackButton } from '../atoms';
import { acceptInvite } from '../db';

export default function JoinScreen({ onBack, onJoined }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length < 4) {
      Alert.alert('Enter a code', 'Paste the invite code your friend sent you.');
      return;
    }
    setLoading(true);
    try {
      const cookbookId = await acceptInvite(trimmed);
      onJoined(cookbookId);
    } catch (e) {
      Alert.alert("Couldn't join", e.message || 'Please double-check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.cream }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ paddingTop: 60, paddingHorizontal: 24, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <BackButton onPress={onBack} color={C.espresso} />
          <View style={{ marginLeft: 8 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 24, fontWeight: '700', color: C.espresso }}>Join a cookbook</Text>
            <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Paste the code a friend shared with you</Text>
          </View>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 24, paddingBottom: 32 }}>
          <Field label="Invite code" value={code} onChangeText={setCode}
            placeholder="ABC123" autoCapitalize="characters" />

          <View style={{ backgroundColor: C.successBg, borderRadius: 12, padding: 14, marginBottom: 24, flexDirection: 'row' }}>
            <Text style={{ fontSize: 16, marginRight: 10 }}>🌿</Text>
            <Text style={{ flex: 1, fontSize: 12, color: C.successText, lineHeight: 18 }}>
              You'll be added as a member. You can browse, save, and add recipes to this cookbook.
            </Text>
          </View>

          <PrimaryButton title={loading ? 'Joining...' : 'Join Cookbook'} onPress={handleJoin} disabled={loading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
