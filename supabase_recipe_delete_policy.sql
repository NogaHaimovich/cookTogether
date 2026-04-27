-- ────────────────────────────────────────────────────────────
-- Allow the recipe author OR the cookbook owner to delete a recipe.
-- Run this once in the Supabase SQL editor.
-- ────────────────────────────────────────────────────────────

-- Make sure RLS is on (it already should be — this is a no-op if so).
alter table public.recipes enable row level security;

-- Drop any older delete policy with the same name so this is re-runnable.
drop policy if exists "recipes_delete_author_or_owner" on public.recipes;

create policy "recipes_delete_author_or_owner"
on public.recipes
for delete
to authenticated
using (
  -- the user wrote this recipe …
  author_id = auth.uid()
  -- … or they own the cookbook it lives in
  or exists (
    select 1
    from public.cookbooks c
    where c.id = recipes.cookbook_id
      and c.owner_id = auth.uid()
  )
);

-- ────────────────────────────────────────────────────────────
-- Optional: matching storage cleanup permission for the bucket.
-- Authors uploaded their own image under "<auth.uid()>/...", so the
-- existing per-user storage policy already lets them remove it.
-- Cookbook owners who didn't upload the image will silently fail
-- the storage delete — that's OK, the DB row is the source of truth
-- and the app already swallows that error.
-- ────────────────────────────────────────────────────────────
