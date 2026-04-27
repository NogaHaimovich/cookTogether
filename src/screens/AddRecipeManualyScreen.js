import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, StatusBar,
} from 'react-native';
import { C, F } from '../theme';
import { PrimaryButton, BackButton, SmallButton } from '../atoms';

// --- Components moved outside for performance ---
const Input = (props) => (
  <TextInput
    {...props}
    style={{
      backgroundColor: C.warmWhite,
      borderWidth: 1.5,
      borderColor: C.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 13,
      color: C.espresso,
    }}
    placeholderTextColor={C.muted}
  />
);

const Label = ({ children }) => (
  <Text
    style={{
      fontSize: 14,
      color: C.espresso,
      fontWeight: '600',
      letterSpacing: 0.5,
      marginBottom: 8,
    }}
  >
    {children}
  </Text>
);

export default function AddRecipeManualyScreen({
  books,
  defaultBookId,
  onSave,
  onBack,
  onCreateBook,
}) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [cookTime, setCookTime] = useState('');
  const [servings, setServings] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [ingredientInput, setIngredientInput] = useState('');
  const [instructions, setInstructions] = useState([]);
  const [instructionInput, setInstructionInput] = useState('');


  const [saving, setSaving] = useState(false);

  const [selectedBook, setSelectedBook] = useState(
    defaultBookId ? books.find(b => b.id === defaultBookId) : null
  );

  const steps = {
    1: 'Basics',
    2: 'Ingredients',
    3: 'Steps',
    4: 'Cookbook',
  };

  useEffect(() => {
    if (selectedBook) {
      const fresh = books.find(b => b.id === selectedBook.id);
      if (fresh && fresh !== selectedBook) setSelectedBook(fresh);
    } else if (defaultBookId) {
      const found = books.find(b => b.id === defaultBookId);
      if (found) setSelectedBook(found);
    } else if (books.length === 1) {
      setSelectedBook(books[0]);
    }
  }, [books]);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleSave = async () => {
    if (!selectedBook || saving) return;
    setSaving(true);
    try {
      await onSave({
        cookbook_id: selectedBook.id,
        title: name.trim() || 'Untitled Recipe',
        time: cookTime || '30 min',
        servings: servings ? Number(servings) || 4 : 4,
        tags: ['saved'],
        ingredients,
        steps: instructions,
      }, selectedBook);
    } catch (e) {
      Alert.alert('Could not save recipe', e.message || 'Please try again.');
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onBack();
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <ScrollView contentContainerStyle={{ padding: 20 }}>
              <Label>Recipe Name *</Label>
              <Input placeholder="e.g Grandma's apple pie" value={name} onChangeText={setName} />
              <View style={{ flexDirection: 'row', marginTop: 16 }}>
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Label>Cook time</Label>
                  <Input placeholder="e.g 30 min" value={cookTime} onChangeText={setCookTime} />
                </View>
                <View style={{ flex: 1 }}>
                  <Label>Servings</Label>
                  <Input placeholder="e.g 4" value={servings} onChangeText={setServings} keyboardType="numeric" />
                </View>
              </View>
            </ScrollView>
            <View style={{ padding: 16, borderTopWidth: 1, borderColor: C.border }}>
              <PrimaryButton title="Continue →" onPress={handleNext} disabled={!name.trim()} />
            </View>
          </>
        );
      case 2:
        return (
          <View style={{ flex: 1, padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, width: "100%" }}>
              <Input 
                placeholder="e.g 2 cups flour" 
                style={{ width: '80%', marginRight: 10 }}
                value={ingredientInput}
                onChangeText={setIngredientInput}
              />
              <View style={{ width: '20%' }}>
                <SmallButton title="+" onPress={() => {
                  if (ingredientInput.trim()) {
                    setIngredients([...ingredients, ingredientInput.trim()]);
                    setIngredientInput('');
                  }
                }} color={C.appBg} />
              </View>
            </View>

            {ingredients.length > 0 && (
              <View>
                {ingredients.map((ing, idx) => (
                  <View 
                    key={idx} 
                    style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      marginTop: 8, 
                      backgroundColor: C.card, 
                      padding: 12, 
                      borderRadius: 8, 
                      gap: 10 
                    }}
                  >
                    <View style={{ 
                      backgroundColor: C.terraDeep, 
                      borderRadius: 10, 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      width: 20, 
                      height: 20 
                    }}>
                      <Text style={{ color: C.parchment, fontSize: 12, fontWeight: 'bold' }}>
                        {idx + 1}
                      </Text>
                    </View>
                    <Text style={{ flex: 1 }}>{ing}</Text>
                  </View>
                ))}
              </View>
            )}

            <PrimaryButton 
              title="Next →" 
              onPress={handleNext} 
              style={{ marginTop: 20 }} 
            />
          </View>
        );
      case 3:
        return (
          <View style={{ flex: 1, padding: 20 }}>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, width: "100%" }}>
              <Input 
                placeholder="Describe the steps..." 
                style={{ width: '80%', marginRight: 10 }}
                value={instructionInput}
                onChangeText={setInstructionInput}
              />
              <View style={{ width: '20%' }}>
                <SmallButton title="+" onPress={() => {
                  if (instructionInput.trim()) {
                    setInstructions([...instructions, instructionInput.trim()]);
                    setInstructionInput('');
                  }
                }} color={C.appBg} />
              </View>
            </View>

            {instructions.length > 0 && (
              <View>
                {instructions.map((inst, idx) => (
                  <View 
                    key={idx} 
                    style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      marginTop: 8, 
                      backgroundColor: C.card, 
                      padding: 12, 
                      borderRadius: 8, 
                      gap: 10 
                    }}
                  >
                    <View style={{ 
                      backgroundColor: C.terraDeep, 
                      borderRadius: 10, 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      width: 20, 
                      height: 20 
                    }}>
                      <Text style={{ color: C.parchment, fontSize: 12, fontWeight: 'bold' }}>
                        {idx + 1}
                      </Text>
                    </View>
                    
                    <Text style={{ flex: 1 }}>{inst}</Text>
                  </View>
                ))}
              </View>
            )}

            <PrimaryButton 
              title="Next →" 
              onPress={handleNext} 
              style={{ marginTop: 20 }} 
            />
          </View>
        );
      case 4:
        return (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>Save to which cookbook?</Text>
            {books.length === 0 ? (
              <View style={{ padding: 28, alignItems: 'center' }}>
                <Text>No cookbooks yet</Text>
                <PrimaryButton title="+ Create a Cookbook" onPress={onCreateBook} />
              </View>
            ) : (
              books.map(b => (
                <TouchableOpacity key={b.id} onPress={() => setSelectedBook(b)} style={{ padding: 14, marginBottom: 8, borderWidth: 2, borderColor: selectedBook?.id === b.id ? C.terra : C.border, borderRadius: 14 }}>
                  <Text style={{ fontSize: 30 }}>{b.emoji}</Text>
                  <Text>{b.name}</Text>
                </TouchableOpacity>
              ))
            )}
            <PrimaryButton title={saving ? 'Saving...' : 'Save Recipe'} onPress={handleSave} disabled={!selectedBook || saving} />
          </ScrollView>
        );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.parchment }}>
      <StatusBar barStyle="light-content" />
      <View style={{ backgroundColor: C.warmWhite, paddingTop: 60, paddingHorizontal: 20, paddingBottom: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <BackButton onPress={handleBack} color={C.espresso} />
          <Text style={{ marginLeft: 20, fontSize: 11, color: C.espresso, fontWeight: '600' }}>STEP {step} OF 4</Text>
        </View>
        <Text style={{ fontFamily: F.serif, color: C.espresso, fontSize: 22, fontWeight: '700', marginTop: 10 }}>
          {steps[step]}
        </Text>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {renderStepContent()}
      </KeyboardAvoidingView>
    </View>
  );
}