import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { C, F } from '../theme';
import { PrimaryButton } from '../atoms';

const EMOJIS = ['📖', '🏡', '🌿', '🍞', '🍜', '🎂', '🥗', '🍣', '🌮', '🫕'];

export default function NewBookModal({ visible, onSave, onClose }) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📖');
  const [saving, setSaving] = useState(false);

  const reset = () => { setName(''); setEmoji('📖'); setSaving(false); };
  const handleClose = () => { reset(); onClose(); };
  const handleSave = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        emoji,
        color: C.bookOrange,
      });
      reset();
    } catch (e) {
      Alert.alert('Could not create cookbook', e.message || 'Please try again.');
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: C.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
            <View style={{ alignItems: 'center', paddingTop: 12 }}>
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: C.parchment }} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
              paddingHorizontal: 22, paddingVertical: 14 }}>
              <Text style={{ fontFamily: F.serif, fontSize: 20, fontWeight: '700', color: C.espresso }}>
                New Cookbook
              </Text>
              <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Text style={{ fontSize: 22, color: C.muted }}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={{ paddingHorizontal: 22, paddingBottom: 32 }}>
              <Text style={{ fontSize: 13, color: C.muted, marginBottom: 8 }}>Pick an icon</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 18 }}>
                {EMOJIS.map(e => {
                  const sel = emoji === e;
                  return (
                    <TouchableOpacity key={e} onPress={() => setEmoji(e)} activeOpacity={0.85}
                      style={{
                        width: 42, height: 42, borderRadius: 12, marginRight: 8, marginBottom: 8,
                        backgroundColor: sel ? C.bookOrange : C.parchment,
                        borderWidth: 2, borderColor: sel ? C.terra : 'transparent',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                      <Text style={{ fontSize: 22 }}>{e}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={{ fontSize: 12, fontWeight: '600', color: C.brown, marginBottom: 6, letterSpacing: 0.3 }}>
                Cookbook name
              </Text>
              <TextInput
                style={{ backgroundColor: C.warmWhite, borderWidth: 1.5, borderColor: C.border,
                  borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: C.espresso }}
                placeholder="e.g. Summer BBQ"
                placeholderTextColor={C.muted}
                value={name}
                onChangeText={setName}
              />

              <PrimaryButton title={saving ? 'Creating...' : 'Create Cookbook'} onPress={handleSave} disabled={!name.trim() || saving} style={{ marginTop: 18 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
