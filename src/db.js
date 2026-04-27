// All Supabase queries live here so screens stay readable.
import { supabase } from './supabase';
import { C } from './theme';

// ────────────────────────────────────────────────
// Cookbooks
// ────────────────────────────────────────────────

// Returns the cookbooks the current user is a member of, with recipes + members joined.
export async function fetchCookbooks() {
  // 1. Get cookbooks the user is a member of (RLS handles filtering)
  const { data: cookbooks, error } = await supabase
    .from('cookbooks')
    .select('id, name, emoji, color, owner_id, created_at')
    .order('created_at', { ascending: true });
  if (error) throw error;

  if (!cookbooks?.length) return [];

  const ids = cookbooks.map(c => c.id);

  // 2. Recipes for those cookbooks
  const { data: recipes, error: rErr } = await supabase
    .from('recipes')
    .select('*')
    .in('cookbook_id', ids)
    .order('created_at', { ascending: true });
  if (rErr) throw rErr;

  // 3. Members for those cookbooks (with display names)
  const { data: members, error: mErr } = await supabase
    .from('cookbook_members')
    .select('cookbook_id, user_id, role, profiles(display_name)')
    .in('cookbook_id', ids);
  if (mErr) throw mErr;

  // Stitch together
  return cookbooks.map(cb => ({
    ...cb,
    recipes: (recipes || [])
      .filter(r => r.cookbook_id === cb.id)
      .map(r => ({
        id: r.id,
        title: r.title,
        time: r.time,
        servings: r.servings,
        tags: r.tags || [],
        ingredients: r.ingredients || [],
        steps: r.steps || [],
        source_type: r.source_type || 'manual',
        raw_text: r.raw_text || null,
        image_url: r.image_url || null,
        author: r.author_name || 'Unknown',
        author_id: r.author_id,
      })),
    members: (members || [])
      .filter(m => m.cookbook_id === cb.id)
      .map(m => m.profiles?.display_name || 'Friend'),
  }));
}

export async function createCookbook({ name, emoji, color }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  // Use server-side SECURITY DEFINER function (bypasses RLS, derives owner from auth.uid())
  const { data, error } = await supabase.rpc('create_cookbook', {
    p_name: name,
    p_emoji: emoji,
    p_color: color || C.bookOrange,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteCookbook(cookbookId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  // Server-side SECURITY DEFINER function (only the owner is allowed)
  const { error } = await supabase.rpc('delete_cookbook', {
    p_cookbook_id: cookbookId,
  });
  if (error) throw new Error(error.message);
}

// ────────────────────────────────────────────────
// Recipes
// ────────────────────────────────────────────────

export async function addRecipe({
  cookbook_id,
  title,
  time,
  servings,
  tags,
  ingredients,
  steps,
  source_type,   // 'manual' | 'text' | 'image'
  raw_text,      // original pasted text for source_type === 'text'
  image_url,     // public URL for source_type === 'image'
}) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  // Look up display name for author label
  const { data: profile } = await supabase
    .from('profiles').select('display_name').eq('id', user.id).single();

  const { data, error } = await supabase
    .from('recipes')
    .insert({
      cookbook_id,
      title,
      time: time || '30 min',
      servings: servings || 4,
      tags: tags || [],
      ingredients: ingredients || [],
      steps: steps || [],
      source_type: source_type || 'manual',
      raw_text: raw_text || null,
      image_url: image_url || null,
      author_id: user.id,
      author_name: profile?.display_name || 'You',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Delete a single recipe. RLS should restrict this to the recipe's
// author or the owner of the cookbook (see supabase_recipe_delete_policy.sql).
// If the recipe had an uploaded image, we also try to remove it from storage.
export async function deleteRecipe(recipeId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  // Look up the row first so we can clean up its storage object (if any).
  const { data: row, error: selErr } = await supabase
    .from('recipes')
    .select('id, image_url')
    .eq('id', recipeId)
    .single();
  if (selErr) throw selErr;

  // Delete the DB row
  const { error: delErr } = await supabase
    .from('recipes')
    .delete()
    .eq('id', recipeId);
  if (delErr) throw delErr;

  // Best-effort storage cleanup. Ignore errors — the DB row is the source of truth.
  if (row?.image_url) {
    try {
      // public URL looks like .../storage/v1/object/public/recipe-images/<userId>/<file>
      const marker = '/recipe-images/';
      const idx = row.image_url.indexOf(marker);
      if (idx !== -1) {
        const path = row.image_url.slice(idx + marker.length);
        await supabase.storage.from('recipe-images').remove([path]);
      }
    } catch {
      /* ignore */
    }
  }
}

// ────────────────────────────────────────────────
// Recipe images (Supabase Storage)
// ────────────────────────────────────────────────

// Uploads a local image (file:// URI from expo-image-picker) to the
// `recipe-images` bucket under "<userId>/<timestamp>.<ext>" and
// returns the public URL.
export async function uploadRecipeImage(localUri) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');
  if (!localUri) throw new Error('No image selected');

  // Derive extension + content type from the URI (default to jpg)
  const extMatch = /\.([a-zA-Z0-9]+)(?:\?.*)?$/.exec(localUri);
  const ext = (extMatch?.[1] || 'jpg').toLowerCase();
  const contentType = ext === 'png' ? 'image/png'
                    : ext === 'webp' ? 'image/webp'
                    : ext === 'heic' ? 'image/heic'
                    : 'image/jpeg';

  // RN-friendly: fetch the local file and read as ArrayBuffer.
  // Supabase JS v2 accepts ArrayBuffer in storage.upload() on RN.
  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const path = `${user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase
    .storage
    .from('recipe-images')
    .upload(path, arrayBuffer, {
      contentType,
      upsert: false,
    });
  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase
    .storage
    .from('recipe-images')
    .getPublicUrl(path);

  return publicUrl;
}

// ────────────────────────────────────────────────
// Saved recipes
// ────────────────────────────────────────────────

export async function fetchSavedIds() {
  const { data, error } = await supabase
    .from('saved_recipes')
    .select('recipe_id');
  if (error) throw error;
  return (data || []).map(r => r.recipe_id);
}

export async function toggleSaved(recipeId, currentlySaved) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  if (currentlySaved) {
    const { error } = await supabase
      .from('saved_recipes')
      .delete()
      .eq('user_id', user.id)
      .eq('recipe_id', recipeId);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('saved_recipes')
      .insert({ user_id: user.id, recipe_id: recipeId });
    if (error) throw error;
  }
}

// ────────────────────────────────────────────────
// Invites
// ────────────────────────────────────────────────

function randomCode(len = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // skip ambiguous chars
  let out = '';
  for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export async function createInvite(cookbookId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  // Try a few times in case of (very rare) code collision
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomCode();
    const { data, error } = await supabase
      .from('invites')
      .insert({ code, cookbook_id: cookbookId, created_by: user.id })
      .select()
      .single();
    if (!error) return data.code;
    if (error.code !== '23505') throw error; // 23505 = unique violation, try again
  }
  throw new Error('Could not generate an invite code, please try again');
}

export async function acceptInvite(code) {
  const { data, error } = await supabase.rpc('accept_invite', { invite_code: code.toUpperCase() });
  if (error) throw error;
  return data; // cookbook id
}
