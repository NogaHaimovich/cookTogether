import React, { useState, useEffect, useCallback } from 'react';
import { View, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { C } from './src/theme';
import { AuthProvider, useAuth } from './src/auth';
import {
  fetchCookbooks,
  fetchSavedIds,
  toggleSaved,
  createCookbook,
  deleteCookbook,
  addRecipe,
  deleteRecipe,
  uploadRecipeImage
} from './src/db';
import { supabase } from './src/supabase';

import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import BookDetailScreen from './src/screens/BookDetailScreen';
import RecipeScreen from './src/screens/RecipeScreen';
import JoinScreen from './src/screens/JoinScreen';
import AddRecipeScreen from './src/screens/AddRecipeScreen';
import AddRecipeManualyScreen from './src/screens/AddRecipeManualyScreen';
import AddRecipeAsImageScreen from './src/screens/AddRecipeAsImageScreen';
import AddRecipeAsOneTextScreen from './src/screens/AddRecipeAsOneTextScreen';

import NewBookModal from './src/modals/NewBookModal';

function FullScreenLoader() {
  return (
    <View style={{ flex: 1, backgroundColor: C.cream, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={C.terra} />
    </View>
  );
}

function AuthGate() {
  const { session, loading } = useAuth();
  const [authScreen, setAuthScreen] = useState('login');

  if (loading) return <FullScreenLoader />;

  if (!session) {
    return authScreen === 'login' ? (
      <LoginScreen onGoSignup={() => setAuthScreen('signup')} />
    ) : (
      <SignupScreen onBack={() => setAuthScreen('login')} />
    );
  }

  return <SignedInApp />;
}

function SignedInApp() {
  const { user, signOut } = useAuth();

  const [screen, setScreen] = useState('dashboard');
  const [books, setBooks] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeBook, setActiveBook] = useState(null);
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [showNewBook, setShowNewBook] = useState(false);
  const [displayName, setDisplayName] = useState('');

  // Load display name
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) return;
      const { data } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();

      if (!cancelled) {
        setDisplayName(
          data?.display_name || user.email?.split('@')[0] || 'Friend'
        );
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const reload = useCallback(async () => {
    try {
      const [bks, saved] = await Promise.all([
        fetchCookbooks(),
        fetchSavedIds()
      ]);
      setBooks(bks);
      setSavedIds(saved);
    } catch (e) {
      Alert.alert('Could not load your cookbooks', e.message || 'Pull down to retry.');
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoadingData(true);
      await reload();
      setLoadingData(false);
    })();
  }, [reload]);

  const onRefresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  // ===== Handlers =====

  const handleAddBook = async (bookPayload) => {
    await createCookbook(bookPayload);
    await reload();
    setShowNewBook(false);
  };

  const handleDeleteBook = async (bookId) => {
    try {
      await deleteCookbook(bookId);
      setScreen('dashboard');
      setActiveBook(null);
      await reload();
    } catch (e) {
      Alert.alert('Could not delete cookbook', e.message || 'Please try again.');
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    // Optimistic UI: drop the recipe from local state immediately so the
    // book detail screen updates without waiting for the network round-trip.
    setBooks(prev =>
      prev.map(b => ({
        ...b,
        recipes: (b.recipes || []).filter(r => r.id !== recipeId),
      }))
    );
    setSavedIds(prev => prev.filter(id => id !== recipeId));

    // If the user was viewing that recipe, bounce them back to the cookbook
    if (activeRecipe?.id === recipeId) {
      setActiveRecipe(null);
      setScreen(activeBook ? 'bookDetail' : 'dashboard');
    }

    try {
      await deleteRecipe(recipeId);
      // Re-sync with server in the background to catch any drift
      reload();
    } catch (e) {
      Alert.alert('Could not delete recipe', e.message || 'Please try again.');
      // Roll back by refetching the truth from the server
      await reload();
    }
  };

  const handleToggleSave = async (recipeId) => {
    const currentlySaved = savedIds.includes(recipeId);

    setSavedIds(prev =>
      currentlySaved
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );

    try {
      await toggleSaved(recipeId, currentlySaved);
    } catch (e) {
      setSavedIds(prev =>
        currentlySaved
          ? [...prev, recipeId]
          : prev.filter(id => id !== recipeId)
      );
      Alert.alert('Could not update saved', e.message || 'Please try again.');
    }
  };

  // ===== Save handlers for the 3 add-recipe flows =====

  // After any successful save, refresh and jump into the cookbook detail.
  const finishSaveAndOpen = async (cookbookId) => {
    await reload();
    const fresh = (await fetchCookbooks()).find(b => b.id === cookbookId);
    setActiveBook(fresh || { id: cookbookId });
    setScreen('bookDetail');
  };

  // Manual flow: structured ingredients/steps already built by the screen.
  const handleSaveManualRecipe = async (payload /* , book */) => {
    try {
      await addRecipe({
        cookbook_id: payload.cookbook_id,
        title: payload.title,
        time: payload.time,
        servings: payload.servings,
        tags: payload.tags,
        ingredients: payload.ingredients,
        steps: payload.steps,
        source_type: 'manual',
      });
      await finishSaveAndOpen(payload.cookbook_id);
    } catch (e) {
      Alert.alert('Could not save recipe', e.message || 'Please try again.');
    }
  };

  // Pasted text flow: store the whole text in raw_text.
  // First non-empty line is used as a sensible default title.
  const handleSaveTextRecipe = async ({ content, cookbookId }) => {
    try {
      const firstLine =
        (content || '').split('\n').map(l => l.trim()).find(Boolean) || 'Untitled Recipe';
      await addRecipe({
        cookbook_id: cookbookId,
        title: firstLine.replace(/^#+\s*/, '').slice(0, 80),
        tags: ['pasted'],
        source_type: 'text',
        raw_text: content,
      });
      await finishSaveAndOpen(cookbookId);
    } catch (e) {
      Alert.alert('Could not save recipe', e.message || 'Please try again.');
    }
  };

  // Image flow: upload to storage, then save the URL on the recipe row.
  const handleSaveImageRecipe = async ({ recipeName, cookbookId, imageUri }) => {
    try {
      let image_url = null;
      if (imageUri) image_url = await uploadRecipeImage(imageUri);
      await addRecipe({
        cookbook_id: cookbookId,
        title: recipeName || 'Untitled Recipe',
        tags: ['photo'],
        source_type: 'image',
        image_url,
      });
      await finishSaveAndOpen(cookbookId);
    } catch (e) {
      Alert.alert('Could not save recipe', e.message || 'Please try again.');
    }
  };

  const handleJoined = async (cookbookId) => {
    await reload();
    setScreen('dashboard');

    setTimeout(() => {
      setActiveBook({ id: cookbookId });
      setScreen('bookDetail');
    }, 100);
  };

  const goBack = () => {
    if (screen === 'recipe') {
      setScreen(activeBook ? 'bookDetail' : 'saved');
      setActiveRecipe(null);
    } else if (screen === 'bookDetail') {
      setScreen('dashboard');
      setActiveBook(null);
    } else if (screen === 'saved') {
      setScreen('dashboard');
    } else if (screen === 'join') {
      setScreen('dashboard');
    } else if (screen === 'addRecipe') {
      setScreen(activeBook ? 'bookDetail' : 'dashboard');
    } else if( (screen === 'addRecipeManually') || (screen === 'addRecipeAsImage') || (screen === 'addRecipeAsOneText') ) {
      setScreen('addRecipe');
    }
  };

  const goAddManually = () => {
    setScreen('addRecipeManually');
  }

  const goAddAsImage = () => {
    setScreen('addRecipeAsImage');
  }

  const goAddAsOneText = () => {
    setScreen('addRecipeAsOneText');
  }

  const currentBook = activeBook
    ? books.find(b => b.id === activeBook.id) || null
    : null;

  useEffect(() => {
    if (screen === 'bookDetail' && activeBook && !currentBook && !loadingData) {
      setScreen('dashboard');
      setActiveBook(null);
    }
  }, [screen, activeBook, currentBook, loadingData]);

  return (
    <View style={{ flex: 1 }}>
      {screen === 'dashboard' && (
        <DashboardScreen
          books={books}
          savedIds={savedIds}
          userName={displayName}
          loading={loadingData}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onOpenBook={(b) => {
            setActiveBook(b);
            setScreen('bookDetail');
          }}
          onNewBook={() => setShowNewBook(true)}
          onAddRecipe={() => setScreen('addRecipe')}
          onOpenSaved={() => setScreen('saved')}
          onJoinCookbook={() => setScreen('join')}
          onSignOut={signOut}
        />
      )}

      {screen === 'join' && (
        <JoinScreen onBack={goBack} onJoined={handleJoined} />
      )}


      {screen === 'bookDetail' && currentBook && (
        <BookDetailScreen
          book={currentBook}
          currentUserId={user?.id}
          onBack={goBack}
          onOpenRecipe={(r, b) => {
            setActiveRecipe(r);
            setActiveBook(b);
            setScreen('recipe');
          }}
          onAddToBook={() => setScreen('addRecipe')}
          onDelete={handleDeleteBook}
          onDeleteRecipe={handleDeleteRecipe}
        />
      )}

      {screen === 'recipe' && activeRecipe && (
        <RecipeScreen
          recipe={activeRecipe}
          book={currentBook || { name: 'Saved', emoji: '❤️' }}
          onBack={goBack}
          isSaved={savedIds.includes(activeRecipe.id)}
          onToggleSave={() => handleToggleSave(activeRecipe.id)}
        />
      )}

      {screen === 'addRecipe' && (
        <AddRecipeScreen
          onBack={goBack}
          onAddManually={goAddManually}
          onAddAsImage={goAddAsImage}
          onAddAsOneText={goAddAsOneText}
        />
      )}

      {screen === 'addRecipeManually' && (
        <AddRecipeManualyScreen
          books={books}
          defaultBookId={activeBook?.id}
          onBack={goBack}
          onSave={handleSaveManualRecipe}
          onCreateBook={() => setShowNewBook(true)}
        />
      )}

      {screen === 'addRecipeAsImage' && (
        <AddRecipeAsImageScreen
          books={books}
          onBack={goBack}
          onCreateBook={handleAddBook}
          onSave={handleSaveImageRecipe}
        />
      )}

      {screen === 'addRecipeAsOneText' && (
        <AddRecipeAsOneTextScreen
          books={books}
          onBack={goBack}
          onCreateBook={handleAddBook}
          onSave={handleSaveTextRecipe}
        />
      )}

      <NewBookModal
        visible={showNewBook}
        onSave={handleAddBook}
        onClose={() => setShowNewBook(false)}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}