-- ============================================================
-- Migration: support 3 ways to add recipes
--   1. manual  -> structured ingredients + steps (existing)
--   2. text    -> raw pasted text in `raw_text`
--   3. image   -> photo uploaded to Storage, URL in `image_url`
-- Run this in the Supabase SQL editor.
-- ============================================================

-- 1. New columns on recipes ----------------------------------
alter table public.recipes
  add column if not exists source_type text not null default 'manual',
  add column if not exists raw_text    text,
  add column if not exists image_url   text;

-- Constrain source_type to known values
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'recipes_source_type_check'
  ) then
    alter table public.recipes
      add constraint recipes_source_type_check
      check (source_type in ('manual', 'text', 'image'));
  end if;
end $$;

-- 2. Storage bucket for recipe images ------------------------
insert into storage.buckets (id, name, public)
values ('recipe-images', 'recipe-images', true)
on conflict (id) do nothing;

-- 3. RLS policies on storage.objects -------------------------
-- (storage.objects already has RLS enabled by Supabase)

-- Anyone (even anon) can read the public images
drop policy if exists "Public read recipe images" on storage.objects;
create policy "Public read recipe images"
  on storage.objects for select
  to public
  using (bucket_id = 'recipe-images');

-- Authenticated users can upload, but only into a folder named after their auth.uid()
-- e.g. a path like "<auth.uid()>/<timestamp>.jpg"
drop policy if exists "Users can upload their own recipe images" on storage.objects;
create policy "Users can upload their own recipe images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can update / delete only their own files
drop policy if exists "Users can update their own recipe images" on storage.objects;
create policy "Users can update their own recipe images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own recipe images" on storage.objects;
create policy "Users can delete their own recipe images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
