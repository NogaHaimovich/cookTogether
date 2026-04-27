import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { C, F } from '../theme';

function BookCard({ book, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}
      style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border,
        flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
      <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: book.color,
        alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
        <Text style={{ fontSize: 26 }}>{book.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: C.espresso }}>{book.name}</Text>
        <Text style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>
          {book.recipes.length} recipe{book.recipes.length !== 1 ? 's' : ''} · {book.members.length} member{book.members.length !== 1 ? 's' : ''}
        </Text>
      </View>
      <Text style={{ color: C.muted, fontSize: 18 }}>›</Text>
    </TouchableOpacity>
  );
}

export default function DashboardScreen({
  books, savedIds, userName, loading, refreshing,
  onOpenBook, onNewBook, onAddRecipe, onOpenSaved, onJoinCookbook, onSignOut, onRefresh,
}) {
  const recent = books.flatMap(b => b.recipes.map(r => ({ ...r, bookName: b.name, bookEmoji: b.emoji })))
    .slice(-4).reverse();

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'You can sign back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: onSignOut },
    ]);
  };

  const initial = (userName || 'F').trim().charAt(0).toUpperCase();

  return (
    <View style={{ flex: 1, backgroundColor: C.appBg }}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={C.terra} /> : undefined}
      >
        {/* Welcome card — white card on cream strip */}
        <View style={{ backgroundColor: C.cream, paddingTop: 60, paddingHorizontal: 16, paddingBottom: 14 }}>
          <View style={{
            backgroundColor: 'white', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border,
            flexDirection: 'row', alignItems: 'center',
            shadowColor: C.espresso, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
          }}>
            {/* Avatar with halo + status dot */}
            <View style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
              <View style={{
                width: 54, height: 54, borderRadius: 27, backgroundColor: C.bookYellow,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <View style={{
                  width: 48, height: 48, borderRadius: 24, backgroundColor: C.terra,
                  alignItems: 'center', justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: 'white' }}>{initial}</Text>
                </View>
              </View>
              <View style={{
                position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, borderRadius: 6,
                backgroundColor: C.onlineDot, borderWidth: 2, borderColor: 'white',
              }} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, color: C.muted, fontWeight: '500' }}>Welcome back</Text>
              <Text style={{ fontFamily: F.serif, fontSize: 18, fontWeight: '700', color: C.espresso, marginTop: 1 }}>
                {userName || 'Friend'}
              </Text>
            </View>


            {/* Sign out */}
            <TouchableOpacity onPress={confirmSignOut} activeOpacity={0.8}
              style={{ width: 86, height: 20, borderRadius: 18, backgroundColor: C.warmWhite,
                borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 16 }}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Add */}
        <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
          <TouchableOpacity onPress={onAddRecipe} activeOpacity={0.85}
            style={{ backgroundColor: C.terra, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20,
              flexDirection: 'row', alignItems: 'center',
              shadowColor: C.terra, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
            <Text style={{ fontSize: 22, color: 'white', marginRight: 12 }}>+</Text>
            <View>
              <Text style={{ fontSize: 15, fontWeight: '600', color: 'white' }}>Add a Recipe</Text>
              <Text style={{ fontSize: 11, color: 'white', opacity: 0.8, marginTop: 1 }}>Paste from anywhere</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Cookbooks */}
        <View style={{ paddingHorizontal: 20, marginTop: 22 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 18, fontWeight: '700', color: C.espresso }}>My Cookbooks</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={onJoinCookbook}>
                <Text style={{ fontSize: 12, color: C.terra, fontWeight: '600' }}>Join</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onNewBook} style={{ marginLeft: 14 }}>
                <Text style={{ fontSize: 12, color: C.terra, fontWeight: '600' }}>+ New</Text>
              </TouchableOpacity>
            </View>
          </View>
          {loading && books.length === 0 ? (
            <View style={{ paddingVertical: 30, alignItems: 'center' }}>
              <ActivityIndicator color={C.terra} />
            </View>
          ) : books.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 30 }}>
              <Text style={{ fontSize: 36, marginBottom: 10 }}>📕</Text>
              <Text style={{ fontSize: 14, color: C.brown, fontWeight: '500' }}>No cookbooks yet</Text>
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 6, textAlign: 'center' }}>
                Tap "+ New" to create one, or "Join" to enter an invite code.
              </Text>
            </View>
          ) : (
            books.map(book => <BookCard key={book.id} book={book} onPress={() => onOpenBook(book)} />)
          )}
        </View>

        {/* Recent */}
        {recent.length > 0 && (
          <View style={{ paddingLeft: 20, marginTop: 22 }}>
            <Text style={{ fontFamily: F.serif, fontSize: 18, fontWeight: '700', color: C.espresso, marginBottom: 14 }}>
              Recently Saved
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
              {recent.map(r => (
                <View key={r.id} style={{ width: 140, backgroundColor: C.card, borderRadius: 14,
                  padding: 12, borderWidth: 1, borderColor: C.border, marginRight: 10 }}>
                  <Text style={{ fontSize: 24, marginBottom: 8 }}>🍽️</Text>
                  <Text numberOfLines={2} style={{ fontSize: 13, fontWeight: '600', color: C.espresso, marginBottom: 4 }}>
                    {r.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: C.muted }}>{r.bookEmoji} {r.bookName}</Text>
                  <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>⏱ {r.time}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
