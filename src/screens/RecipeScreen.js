import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, StatusBar,
} from 'react-native';
import { C, F } from '../theme';
import { Stat, BackButton } from '../atoms';

// ──────────────────────────────────────────────────────────────
// RecipeScreen — picks one of 3 layouts based on `source_type`:
//   • 'image'  → black background, full-bleed photo
//   • 'text'   → blue background, raw pasted text in a card
//   • 'manual' → blue background, hero stats + Ingredients/Steps tabs
// Older recipes without source_type fall back to 'manual'.
// ──────────────────────────────────────────────────────────────
export default function RecipeScreen({ recipe, book, onBack, isSaved, onToggleSave }) {
  const sourceType =
    recipe.source_type ||
    (recipe.image_url ? 'image' : recipe.raw_text ? 'text' : 'manual');

  if (sourceType === 'image') {
    return <ImageRecipeView recipe={recipe} book={book} onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave} />;
  }
  if (sourceType === 'text') {
    return <TextRecipeView recipe={recipe} book={book} onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave} />;
  }
  return <ManualRecipeView recipe={recipe} book={book} onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave} />;
}

// ──────────────────────────────────────────────────────────────
// Shared hero header (used by all 3 modes)
// ──────────────────────────────────────────────────────────────
function Hero({ onBack, isSaved, onToggleSave, children }) {
  return (
    <View style={{ backgroundColor: C.espresso, paddingTop: 52, paddingHorizontal: 20, paddingBottom: 0 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <BackButton onPress={onBack} color={C.cream} />
      </View>
      {children}
    </View>
  );
}

function HeroTitle({ icon, title, book, author }) {
  return (
    <View style={{ alignItems: 'center', paddingBottom: 20 }}>
      {icon ? <Text style={{ fontSize: 48, marginBottom: 10 }}>{icon}</Text> : null}
      <Text style={{
        fontFamily: F.serif, fontSize: 22, fontWeight: '700',
        color: C.cream, textAlign: 'center', marginBottom: 6,
      }}>
        {title}
      </Text>
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
      }}>
        <Text style={{ fontSize: 14, marginRight: 6 }}>{book?.emoji}</Text>
        <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
          {book?.name}
        </Text>
        {author ? (
          <>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginHorizontal: 6 }}>·</Text>
            <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
              by {author}
            </Text>
          </>
        ) : null}
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────────────────────
// 1. IMAGE mode
// ──────────────────────────────────────────────────────────────
function ImageRecipeView({ recipe, book, onBack, isSaved, onToggleSave }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" />
      <Hero onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave}>
        <HeroTitle title={recipe.title} book={book} />
      </Hero>

      <ScrollView style={{ flex: 1, backgroundColor: '#111' }} contentContainerStyle={{ paddingBottom: 32 }}>
        {recipe.image_url ? (
          <Image
            source={{ uri: recipe.image_url }}
            style={{ width: '100%', aspectRatio: 1 }}
            resizeMode="contain"
          />
        ) : (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📷</Text>
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>No image attached</Text>
          </View>
        )}
        <View style={{ padding: 20, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
            Tap and hold to save the image
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ──────────────────────────────────────────────────────────────
// 2. TEXT (paste) mode
// ──────────────────────────────────────────────────────────────
function TextRecipeView({ recipe, book, onBack, isSaved, onToggleSave }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.appBg }}>
      <StatusBar barStyle="light-content" />
      <Hero onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave}>
        <HeroTitle icon="📋" title={recipe.title} book={book} author={recipe.author} />
      </Hero>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={{
          backgroundColor: 'white',
          borderRadius: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: C.border,
        }}>
          <Text style={{
            fontSize: 14,
            lineHeight: 26,
            color: C.espresso,
          }}>
            {recipe.raw_text || (recipe.steps || []).join('\n') || '(empty)'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ──────────────────────────────────────────────────────────────
// 3. MANUAL mode (structured ingredients + steps)
// ──────────────────────────────────────────────────────────────
function ManualRecipeView({ recipe, book, onBack, isSaved, onToggleSave }) {
  const [tab, setTab] = useState('ingredients');
  const [checked, setChecked] = useState({});
  const [activeStep, setActiveStep] = useState(null);

  const toggleIng = (i) => setChecked(prev => ({ ...prev, [i]: !prev[i] }));

  const ingredients = recipe.ingredients || [];
  const steps = recipe.steps || [];

  return (
    <View style={{ flex: 1, backgroundColor: C.appBg }}>
      <StatusBar barStyle="light-content" />

      <Hero onBack={onBack} isSaved={isSaved} onToggleSave={onToggleSave}>
        <HeroTitle icon="🍳" title={recipe.title} book={book} author={recipe.author} />

        {/* Stat strip */}
        <View style={{
          flexDirection: 'row',
          backgroundColor: 'rgba(255,255,255,0.07)',
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14,
          paddingVertical: 14,
        }}>
          <LightStat icon="⏱" label="Time" value={recipe.time || '—'} />
          <Divider />
          <LightStat icon="👥" label="Serves" value={String(recipe.servings ?? '—')} />
          <Divider />
          <LightStat icon="🧂" label="Items" value={String(ingredients.length)} />
          <Divider />
          <LightStat icon="👨‍🍳" label="Steps" value={String(steps.length)} />
        </View>
      </Hero>

      {/* Tabs */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: 'white',
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: C.border,
      }}>
        {[['ingredients', '🧂 Ingredients'], ['steps', '👨‍🍳 Steps']].map(([t, label]) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)}
            style={{
              flex: 1, paddingVertical: 14, alignItems: 'center',
              borderBottomWidth: 2.5,
              borderBottomColor: tab === t ? C.terra : 'transparent',
            }}>
            <Text style={{
              fontSize: 13, fontWeight: '600',
              color: tab === t ? C.terra : C.muted,
            }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        {tab === 'ingredients' ? (
          <View>
            <Text style={{
              fontSize: 11, color: C.muted, marginBottom: 14,
              letterSpacing: 0.8, fontWeight: '600',
            }}>
              TAP TO CHECK OFF · {ingredients.length} ITEMS
            </Text>
            {ingredients.length === 0 && (
              <EmptyHint text="No ingredients yet" />
            )}
            {ingredients.map((ing, i) => {
              const isChecked = !!checked[i];
              return (
                <TouchableOpacity key={i} onPress={() => toggleIng(i)} activeOpacity={0.7}
                  style={{
                    flexDirection: 'row', alignItems: 'center', gap: 14,
                    paddingVertical: 13, paddingHorizontal: 14,
                    marginBottom: 6,
                    backgroundColor: isChecked ? C.highlightBg : 'white',
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isChecked ? C.terra : C.border,
                  }}>
                  <View style={{
                    width: 22, height: 22, borderRadius: 11,
                    borderWidth: 2,
                    borderColor: isChecked ? C.terra : C.parchment,
                    backgroundColor: isChecked ? C.terra : 'transparent',
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    {isChecked && <Text style={{ color: 'white', fontSize: 12, fontWeight: '700' }}>✓</Text>}
                  </View>
                  <Text style={{
                    flex: 1, fontSize: 14,
                    color: isChecked ? C.muted : C.espresso,
                    textDecorationLine: isChecked ? 'line-through' : 'none',
                  }}>{ing}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View>
            <Text style={{
              fontSize: 11, color: C.muted, marginBottom: 14,
              letterSpacing: 0.8, fontWeight: '600',
            }}>{steps.length} STEPS</Text>
            {steps.length === 0 && (
              <EmptyHint text="No steps yet" />
            )}
            {steps.map((step, i) => {
              const isActive = activeStep === i;
              return (
                <TouchableOpacity key={i} onPress={() => setActiveStep(isActive ? null : i)} activeOpacity={0.85}
                  style={{
                    flexDirection: 'row', gap: 14,
                    marginBottom: 10,
                    backgroundColor: isActive ? C.espresso : 'white',
                    borderRadius: 14,
                    padding: 14,
                    borderWidth: 1,
                    borderColor: isActive ? 'transparent' : C.border,
                  }}>
                  <View style={{
                    width: 28, height: 28, borderRadius: 14,
                    backgroundColor: isActive ? C.terra : C.parchment,
                    alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Text style={{
                      color: isActive ? 'white' : C.brown,
                      fontSize: 13, fontWeight: '700',
                    }}>{i + 1}</Text>
                  </View>
                  <Text style={{
                    flex: 1, fontSize: 14, lineHeight: 22, paddingTop: 4,
                    color: isActive ? C.cream : C.espresso,
                  }}>{step}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ──────────────────────────────────────────────────────────────
// Tiny helpers
// ──────────────────────────────────────────────────────────────
function LightStat({ icon, label, value }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontSize: 16 }}>{icon}</Text>
      <Text style={{ fontSize: 12, fontWeight: '600', color: C.cream, marginTop: 2 }}>{value}</Text>
      <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)' }}>{label}</Text>
    </View>
  );
}

function Divider() {
  return <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.1)' }} />;
}

function EmptyHint({ text }) {
  return (
    <View style={{ paddingVertical: 30, alignItems: 'center' }}>
      <Text style={{ color: C.muted, fontSize: 14 }}>{text}</Text>
    </View>
  );
}
