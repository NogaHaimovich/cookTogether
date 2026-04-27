import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Image,
  KeyboardAvoidingView, Platform, StatusBar, StyleSheet, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { C, F } from '../theme';
import { PrimaryButton, BackButton } from '../atoms';

export default function AddRecipeAsImageScreen({
  books,
  onBack,
  onCreateBook,
  onSave,
}) {
  const [step, setStep] = useState(0);
  const [recipeName, setRecipeName] = useState('');
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);

  const steps = {
    0: 'Upload Image',
    1: 'Choose a Cookbook',
  };

  const pickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow photo access to upload a recipe image.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch (e) {
      Alert.alert('Could not open photos', e.message || 'Please try again.');
    }
  };

  const handleNext = async () => {
    if (step === 0) {
      setStep(1);
    } else if (step === 1 && selectedBookId && !saving) {
      setSaving(true);
      try {
        await onSave({ recipeName, cookbookId: selectedBookId, imageUri });
      } finally {
        setSaving(false);
      }
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.contentContainer}>
            <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <>
                  <Text style={styles.uploadText}>📷</Text>
                  <Text style={styles.uploadLabel}>Tap to upload</Text>
                  <Text style={styles.uploadSubLabel}>Photo, screenshot, or recipe card</Text>
                </>
              )}
            </TouchableOpacity>
            {imageUri && (
              <TouchableOpacity onPress={pickImage} style={{ alignSelf: 'flex-end', marginBottom: 12 }}>
                <Text style={{ color: C.terra || C.espresso, fontSize: 13, fontWeight: '600' }}>Change image</Text>
              </TouchableOpacity>
            )}

            <Text style={styles.inputLabel}>Recipe name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Grandma's Apple Pie"
              placeholderTextColor={C.gray}
              value={recipeName}
              onChangeText={setRecipeName}
            />
          </View>
        );
      case 1:
        return (
          <View style={styles.contentContainer}>
            <View style={styles.recipePreview}>
              <Text style={{ fontWeight: '600' }}>{recipeName || 'Untitled Recipe'}</Text>
              <View style={styles.tag}><Text style={styles.tagText}>Image recipe</Text></View>
            </View>

            <Text style={styles.sectionHeader}>Save to which cookbook?</Text>
            <ScrollView>
              {books.map((book) => (
                <TouchableOpacity
                  key={book.id}
                  style={[
                    styles.bookItem,
                    selectedBookId === book.id && styles.selectedBookItem
                  ]}
                  onPress={() => setSelectedBookId(book.id)}
                >
                  <Text style={styles.bookEmoji}>{book.emoji}</Text>
                  <View>
                    <Text style={styles.bookName}>{book.name}</Text>
                    <Text style={styles.bookMeta}>{book.recipesCount} recipes • {book.membersCount} members</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: C.parchment }}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <BackButton onPress={() => step === 0 ? onBack() : setStep(0)} color={C.espresso} />
          <Text style={styles.stepIndicator}>STEP {step + 1} OF 2</Text>
        </View>
        <Text style={styles.title}>{steps[step]}</Text>
      </View>

      {/* Content */}
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {renderStepContent()}
      </View>

      {/* Footer Button */}
      <View style={styles.footer}>
        <PrimaryButton
          title={step === 0 ? 'Next: Choose Cookbook →' : (saving ? 'Saving...' : 'Save Recipe 🥳')}
          onPress={handleNext}
          disabled={step === 0 ? !recipeName : (!selectedBookId || saving)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: C.warmWhite, paddingTop: 60, paddingHorizontal: 20, paddingBottom: 22 },
  stepIndicator: { marginLeft: 20, fontSize: 11, color: C.espresso, fontWeight: '600', letterSpacing: 0.5 },
  title: { fontFamily: F.serif, color: C.espresso, fontSize: 22, fontWeight: '700', marginLeft: 20, marginTop: 10 },
  contentContainer: { flex: 1, marginTop: 20 },
  
  // Upload Box
  uploadBox: { height: 180, borderWidth: 2, borderColor: C.lightGray, borderStyle: 'dashed', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9F9F9', marginBottom: 20, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%' },
  uploadText: { fontSize: 30, marginBottom: 10 },
  uploadLabel: { fontWeight: '700', color: C.espresso, marginBottom: 4 },
  uploadSubLabel: { fontSize: 12, color: C.gray },
  
  // Inputs
  inputLabel: { marginBottom: 8, fontSize: 14, color: C.espresso },
  input: { backgroundColor: C.white, padding: 16, borderRadius: 8, borderWidth: 1, borderColor: C.lightGray },
  
  // Step 2 Styles
  recipePreview: { backgroundColor: C.white, padding: 16, borderRadius: 12, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { backgroundColor: C.lightGray, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: '600' },
  sectionHeader: { marginBottom: 15, fontSize: 14, color: C.gray },
  
  bookItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  selectedBookItem: { borderColor: C.primary },
  bookEmoji: { fontSize: 24, marginRight: 15 },
  bookName: { fontWeight: '600', color: C.espresso },
  bookMeta: { fontSize: 12, color: C.gray },
  
  footer: { padding: 20, backgroundColor: C.warmWhite }
});