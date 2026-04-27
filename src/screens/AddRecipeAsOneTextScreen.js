import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, StatusBar, StyleSheet
} from 'react-native';
import { C, F } from '../theme';
import { PrimaryButton, BackButton } from '../atoms';

export default function AddRecipeAsOneTextScreen({
  books,
  onBack,
  onSave, // Function to call when submitting the recipe
}) {
  const [step, setStep] = useState(0);
  const [recipeText, setRecipeText] = useState('');
  const [selectedBookId, setSelectedBookId] = useState(null);

  const steps = {
    0: 'Paste Recipe',
    1: 'Cookbook',
  };

  const handleNext = () => {
    if (step === 0 && recipeText.trim().length > 0) {
      setStep(1);
    } else if (step === 1 && selectedBookId) {
      // Pass the collected data back to your main navigation/DB handler
      onSave({ 
        content: recipeText, 
        cookbookId: selectedBookId,
        type: 'text' 
      });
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
        {step === 0 ? (
          <View style={styles.contentContainer}>
            <Text style={styles.helperText}>
              Copy a recipe from anywhere — a website, a chat message, a note — and paste it below.
            </Text>
            <TextInput
              style={styles.textArea}
              placeholder="Paste your full recipe here..."
              placeholderTextColor={C.gray}
              value={recipeText}
              onChangeText={setRecipeText}
              multiline
              textAlignVertical="top"
            />
          </View>
        ) : (
          <View style={styles.contentContainer}>
            <View style={styles.previewBox}>
              <Text style={{ fontWeight: '600', color: C.espresso }}>{recipeText.substring(0, 100)}...</Text>
              <View style={styles.tag}>
                <Text style={styles.tagText}>Pasted recipe</Text>
              </View>
            </View>

            <Text style={styles.sectionHeader}>Save to which cookbook?</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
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
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton 
          title={step === 0 ? 'Continue →' : 'Save Recipe 🥳'} 
          onPress={handleNext}
          disabled={step === 0 ? recipeText.length === 0 : !selectedBookId}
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
  helperText: { fontSize: 14, color: C.espresso, marginBottom: 20, lineHeight: 20 },
  
  textArea: { 
    flex: 1, 
    backgroundColor: C.white, 
    padding: 20, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: C.lightGray,
    marginBottom: 20,
    fontSize: 15
  },

  previewBox: { backgroundColor: C.white, padding: 16, borderRadius: 12, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { backgroundColor: '#e2e8f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  tagText: { fontSize: 10, fontWeight: '600', color: C.espresso },
  
  sectionHeader: { marginBottom: 15, fontSize: 14, color: C.gray },
  bookItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  selectedBookItem: { borderColor: C.primary },
  bookEmoji: { fontSize: 24, marginRight: 15 },
  bookName: { fontWeight: '600', color: C.espresso },
  bookMeta: { fontSize: 12, color: C.gray },
  
  footer: { padding: 20, backgroundColor: C.warmWhite }
});