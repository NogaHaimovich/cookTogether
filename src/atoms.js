import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { C, F } from './theme';

export const Chip = ({ children }) => (
  <View style={styles.chip}><Text style={styles.chipText}>{children}</Text></View>
);

export const Stat = ({ icon, label, value }) => (
  <View style={{ alignItems: 'center', minWidth: 60 }}>
    <Text style={{ fontSize: 16 }}>{icon}</Text>
    <Text style={{ fontSize: 12, fontWeight: '600', color: C.espresso, marginTop: 2 }}>{value}</Text>
    <Text style={{ fontSize: 10, color: C.muted }}>{label}</Text>
  </View>
);

export const PrimaryButton = ({ title, onPress, disabled, style }) => (
  <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.85}
    style={[styles.btnPrimary, disabled && { opacity: 0.5 }, style]}>
    <Text style={styles.btnPrimaryText}>{title}</Text>
  </TouchableOpacity>
);

export const OutlineButton = ({ title, icon, onPress, style }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.btnOutline, style]}>
    {icon ? <Text style={{ fontSize: 16, marginRight: 8 }}>{icon}</Text> : null}
    <Text style={styles.btnOutlineText}>{title}</Text>
  </TouchableOpacity>
);

export const SmallButton = ({ title, icon, onPress, color, textColor, border, style }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.85}
    style={[styles.btnSmall, { backgroundColor: color || C.card, borderColor: border || C.border, borderWidth: border ? 1 : 0 }, style]}>
    {icon ? <Text style={{ fontSize: 14, marginRight: 6, color: textColor || C.espresso }}>{icon}</Text> : null}
    <Text style={[styles.btnSmallText, { color: textColor || C.espresso }]}>{title}</Text>
  </TouchableOpacity>
);

export const Field = ({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize }) => (
  <View style={{ marginBottom: 16 }}>
    {label ? <Text style={styles.label}>{label}</Text> : null}
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={C.muted}
      secureTextEntry={!!secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize || 'sentences'}
    />
  </View>
);

export const BackButton = ({ onPress, color }) => (
  <TouchableOpacity onPress={onPress} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
    <Text style={{ fontSize: 32, color: color || C.cream, lineHeight: 32 }}>‹</Text>
  </TouchableOpacity>
);

export const styles = StyleSheet.create({
  chip: {
    backgroundColor: C.parchment, borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3, marginRight: 4, marginBottom: 4,
  },
  chipText: { color: C.brown, fontSize: 11 },
  label: { fontSize: 12, fontWeight: '600', color: C.brown, marginBottom: 6, letterSpacing: 0.3 },
  input: {
    backgroundColor: C.warmWhite, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 14, color: C.espresso,
  },
  btnPrimary: {
    backgroundColor: C.espresso, borderRadius: 14,
    paddingVertical: 15, alignItems: 'center', justifyContent: 'center',
  },
  btnPrimaryText: { color: C.cream, fontSize: 15, fontWeight: '600', letterSpacing: 0.2 },
  btnOutline: {
    borderWidth: 1.5, borderColor: C.border, borderRadius: 14,
    paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  btnOutlineText: { color: C.espresso, fontSize: 14, fontWeight: '500' },
  btnSmall: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  btnSmallText: { fontSize: 13, fontWeight: '600' },
});
