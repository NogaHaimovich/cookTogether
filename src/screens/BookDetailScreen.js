import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { C, F } from '../theme';
import { Chip, BackButton, SmallButton } from '../atoms';
import ShareSheet from '../modals/ShareSheet';

// Member avatar colors — cool blue family to match the new palette
const MEMBER_COLORS = ['#3a7ab8', '#5a8aa8', '#7a98d4', '#a3b2ed'];

function RecipeCard({ recipe, onPress, canDelete, onDelete }) {
  const sourceType =
    recipe.source_type ||
    (recipe.image_url ? 'image' : recipe.raw_text ? 'text' : 'manual');

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}
      style={{ backgroundColor: C.card, borderRadius: 16, overflow: 'hidden',
        borderWidth: 1, borderColor: C.border, marginBottom: 12 }}>
      <View>
        {sourceType === 'image' && recipe.image_url ? (
          <Image source={{ uri: recipe.image_url }} style={{ width: '100%', height: 140 }} resizeMode="cover" />
        ) : sourceType === 'text' ? (
          <View style={{ backgroundColor: C.successBg, height: 80, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 36 }}>📋</Text>
          </View>
        ) : (
          <View style={{ backgroundColor: C.heroSoft, height: 80, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 36 }}>🍽️</Text>
          </View>
        )}

        {canDelete && (
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.8}
            style={{
              position: 'absolute', top: 10, right: 10,
              width: 34, height: 34, borderRadius: 17,
              backgroundColor: 'rgba(15,31,53,0.75)',
              alignItems: 'center', justifyContent: 'center',
            }}>
            <Text style={{ fontSize: 16, color: 'white' }}>🗑</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ padding: 14 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: C.espresso, marginBottom: 6 }}>{recipe.title}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Chip>⏱ {recipe.time}</Chip>
          <Chip>👥 {recipe.servings}</Chip>
          {recipe.tags.map(t => <Chip key={t}>{t}</Chip>)}
        </View>
        <Text style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>Added by {recipe.author}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function BookDetailScreen({ book, onBack, onOpenRecipe, onAddToBook, onDelete, onDeleteRecipe, currentUserId }) {
  const [showShare, setShowShare] = useState(false);

  const isOwner = currentUserId && book.owner_id === currentUserId;

  const confirmDelete = () => {
    Alert.alert(
      'Delete cookbook?',
      `"${book.name}" and all its recipes will be permanently removed. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete && onDelete(book.id) },
      ],
    );
  };

  const confirmDeleteRecipe = (recipe) => {
    Alert.alert(
      'Delete recipe?',
      `"${recipe.title}" will be permanently removed from this cookbook.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteRecipe && onDeleteRecipe(recipe.id) },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.appBg }}>
      <StatusBar barStyle="light-content" />

      {/* Header — espresso */}
      <View style={{ backgroundColor: C.espresso, paddingTop: 60, paddingHorizontal: 20, paddingBottom: 24 }}>
        <BackButton onPress={onBack} />
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14 }}>
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: book.color,
            alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
            <Text style={{ fontSize: 30 }}>{book.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.serif, color: C.cream, fontSize: 22, fontWeight: '700' }}>{book.name}</Text>
            <Text style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>
              {book.recipes.length} recipe{book.recipes.length !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row' }}>
            {book.members.slice(0, 4).map((m, i) => (
              <View key={m} style={{
                width: 28, height: 28, borderRadius: 14,
                backgroundColor: MEMBER_COLORS[i % MEMBER_COLORS.length],
                borderWidth: 2, borderColor: C.espresso,
                marginLeft: i ? -8 : 0, alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontSize: 11, color: 'white', fontWeight: '600' }}>{m[0]}</Text>
              </View>
            ))}
          </View>
          <Text style={{ fontSize: 12, color: C.muted, marginLeft: 8 }}>{book.members.join(', ')}</Text>
        </View>
      </View>

      {/* Action buttons — Share via WhatsApp opens the ShareSheet */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16 }}>
        <SmallButton title="Share via WhatsApp" icon="📲" color={C.wa} textColor="white"
          onPress={() => setShowShare(true)} style={{ flex: 1, marginRight: 10 }} />
        <SmallButton title="Add Recipe" icon="+" border onPress={onAddToBook} />
      </View>

      {/* Delete (owner only) */}
      {isOwner && (
        <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
          <TouchableOpacity
            onPress={confirmDelete}
            activeOpacity={0.8}
            style={{
              flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
              paddingVertical: 10, paddingHorizontal: 14,
              borderRadius: 12, borderWidth: 1, borderColor: '#d33a3a',
              backgroundColor: 'transparent',
            }}>
            <Text style={{ fontSize: 14, color: '#d33a3a', fontWeight: '600' }}>🗑  Delete cookbook</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {book.recipes.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 40 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>📖</Text>
            <Text style={{ fontSize: 15, fontWeight: '500', color: C.brown }}>No recipes yet</Text>
            <Text style={{ fontSize: 13, color: C.muted, marginTop: 6 }}>Add your first recipe to this cookbook</Text>
          </View>
        ) : (
          book.recipes.map(r => (
            <RecipeCard
              key={r.id}
              recipe={r}
              onPress={() => onOpenRecipe(r, book)}
              canDelete={isOwner || (currentUserId && r.author_id === currentUserId)}
              onDelete={() => confirmDeleteRecipe(r)}
            />
          ))
        )}
      </ScrollView>

      {showShare && <ShareSheet book={book} onClose={() => setShowShare(false)} />}
    </View>
  );
}
