import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, Linking, Alert, Share, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { C, F } from '../theme';
import { openWhatsApp, buildShareMessage } from '../share';
import { createInvite } from '../db';

function ShareOption({ icon, label, color, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}
      style={{ alignItems: 'center', flex: 1 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: color,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: color, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>
      <Text style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function ShareSheet({ book, onClose }) {
  const [phone, setPhone] = useState('');
  const [inviteCode, setInviteCode] = useState(null);
  const [loadingCode, setLoadingCode] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const code = await createInvite(book.id);
        if (!cancelled) setInviteCode(code);
      } catch (e) {
        if (!cancelled) Alert.alert('Could not create invite', e.message || 'Please try again.');
      } finally {
        if (!cancelled) setLoadingCode(false);
      }
    })();
    return () => { cancelled = true; };
  }, [book.id]);

  const message = buildShareMessage(book, inviteCode);

  const copy = async () => {
    try {
      // Use the native iOS share sheet, which includes Copy
      await Share.share({ message });
    } catch (e) {
      Alert.alert('Share failed', e.message);
    }
  };

  const sendEmail = () => {
    Linking.openURL(`mailto:?subject=${encodeURIComponent(book.name)}&body=${encodeURIComponent(message)}`);
  };

  const sendSMS = () => {
    const sep = Platform.OS === 'ios' ? '&' : '?';
    Linking.openURL(`sms:${sep}body=${encodeURIComponent(message)}`);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: C.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
            <View style={{ alignItems: 'center', paddingTop: 12 }}>
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: C.parchment }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
              paddingHorizontal: 22, paddingVertical: 14 }}>
              <Text style={{ fontFamily: F.serif, fontSize: 20, fontWeight: '700', color: C.espresso }}>
                Share Cookbook
              </Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={{ fontSize: 22, color: C.muted }}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={{ paddingHorizontal: 22, paddingBottom: 36 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.successBg,
                borderRadius: 14, padding: 14, marginBottom: 16 }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: book.color,
                  alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Text style={{ fontSize: 22 }}>{book.emoji}</Text>
                </View>
                <View>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: C.espresso }}>{book.name}</Text>
                  <Text style={{ fontSize: 11, color: C.muted }}>{book.recipes.length} recipes</Text>
                </View>
              </View>

              <View style={{ borderRadius: 14, padding: 14, marginBottom: 20, backgroundColor: C.warmWhite,
                borderWidth: 1.5, borderColor: C.border, alignItems: 'center' }}>
                <Text style={{ fontSize: 11, color: C.muted, marginBottom: 4, letterSpacing: 0.5 }}>INVITE CODE</Text>
                {loadingCode ? (
                  <ActivityIndicator color={C.terra} />
                ) : (
                  <Text style={{ fontSize: 26, fontFamily: F.serif, fontWeight: '700', color: C.espresso, letterSpacing: 4 }}>
                    {inviteCode || '——'}
                  </Text>
                )}
                <Text style={{ fontSize: 11, color: C.muted, marginTop: 6, textAlign: 'center' }}>
                  Friends paste this in the app to join your cookbook.
                </Text>
              </View>

              <View style={{ flexDirection: 'row', marginBottom: 24 }}>
                <ShareOption icon="💬" label="WhatsApp" color="#25D366"
                  onPress={() => { openWhatsApp(message); onClose(); }} />
                <ShareOption icon="📋" label="Share…" color="#6b7280" onPress={copy} />
                <ShareOption icon="✉️" label="Email" color="#3b82f6" onPress={sendEmail} />
                <ShareOption icon="📱" label="SMS" color="#007AFF" onPress={sendSMS} />
              </View>

              <Text style={{ fontSize: 12, color: C.muted, textAlign: 'center', marginBottom: 12 }}>
                Or send directly to a phone number
              </Text>
              <View style={{ flexDirection: 'row' }}>
                <TextInput
                  style={{ flex: 1, backgroundColor: C.warmWhite, borderWidth: 1.5, borderColor: C.border,
                    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: C.espresso, marginRight: 8 }}
                  placeholder="+1 555 000 0000"
                  placeholderTextColor={C.muted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
                <TouchableOpacity activeOpacity={0.85}
                  onPress={() => { if (phone) { openWhatsApp(message, phone); onClose(); } }}
                  style={{ backgroundColor: C.wa, borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' }}>
                  <Text style={{ color: 'white', fontSize: 13, fontWeight: '600' }}>Send</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
