-- Cook Together — database schema
-- Run this entire file once in the Supabase SQL editor.
-- Idempotent: re-running it is safe.

-- ────────────────────────────────────────────────────────────────
-- Extensions
-- ────────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ────────────────────────────────────────────────────────────────
-- profiles: one row per auth user (created automatically on signup)
-- ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at   timestamptz not null default now()
);

-- Auto-create a profile row whenever someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ────────────────────────────────────────────────────────────────
-- cookbooks
-- ────────────────────────────────────────────────────────────────
create table if not exists public.cookbooks (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  emoji       text not null default '📖',
  color       text not null default '#f0d4be',
  owner_id    uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create index if not exists cookbooks_owner_idx on public.cookbooks(owner_id);

-- ────────────────────────────────────────────────────────────────
-- cookbook_members: join table (user ↔ cookbook)
-- ────────────────────────────────────────────────────────────────
create table if not exists public.cookbook_members (
  cookbook_id uuid not null references public.cookbooks(id) on delete cascade,
  user_id     uuid not null references auth.users(id)      on delete cascade,
  role        text not null default 'member' check (role in ('owner','member')),
  joined_at   timestamptz not null default now(),
  primary key (cookbook_id, user_id)
);

create index if not exists members_user_idx on public.cookbook_members(user_id);

-- Extra FK so PostgREST can embed `profiles(display_name)` when querying cookbook_members.
-- (The user_id already FKs to auth.users, but PostgREST needs a direct FK to public.profiles
--  for the relational query to resolve.)
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'cookbook_members_user_id_profiles_fkey'
      and conrelid = 'public.cookbook_members'::regclass
  ) then
    alter table public.cookbook_members
      add constraint cookbook_members_user_id_profiles_fkey
      foreign key (user_id) references public.profiles(id) on delete cascade;
  end if;
end $$;

-- Auto-add owner as member when a cookbook is created
create or replace function public.add_owner_as_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.cookbook_members (cookbook_id, user_id, role)
  values (new.id, new.owner_id, 'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_cookbook_created on public.cookbooks;
create trigger on_cookbook_created
  after insert on public.cookbooks
  for each row execute function public.add_owner_as_member();

-- ────────────────────────────────────────────────────────────────
-- recipes
-- ────────────────────────────────────────────────────────────────
create table if not exists public.recipes (
  id           uuid primary key default gen_random_uuid(),
  cookbook_id  uuid not null references public.cookbooks(id) on delete cascade,
  title        text not null,
  time         text not null default '30 min',
  servings     int  not null default 4,
  tags         text[] not null default '{}',
  ingredients  text[] not null default '{}',
  steps        text[] not null default '{}',
  author_id    uuid references auth.users(id) on delete set null,
  author_name  text,
  created_at   timestamptz not null default now()
);

create index if not exists recipes_cookbook_idx on public.recipes(cookbook_id);

-- ────────────────────────────────────────────────────────────────
-- saved_recipes: each user's "save for later" list
-- ────────────────────────────────────────────────────────────────
create table if not exists public.saved_recipes (
  user_id   uuid not null references auth.users(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  saved_at  timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- ────────────────────────────────────────────────────────────────
-- invites: short codes that let someone join a cookbook
-- ────────────────────────────────────────────────────────────────
create table if not exists public.invites (
  code        text primary key,
  cookbook_id uuid not null references public.cookbooks(id) on delete cascade,
  created_by  uuid not null references auth.users(id),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '30 days')
);

-- Helper RPC: accept an invite by code (creates a member row, returns cookbook id)
create or replace function public.accept_invite(invite_code text)
returns uuid
language plpgsql
security definer set search_path = public as $$
declare
  inv public.invites%rowtype;
begin
  select * into inv from public.invites where code = upper(invite_code);
  if not found then
    raise exception 'Invite code not found';
  end if;
  if inv.expires_at < now() then
    raise exception 'Invite has expired';
  end if;
  insert into public.cookbook_members (cookbook_id, user_id, role)
  values (inv.cookbook_id, auth.uid(), 'member')
  on conflict do nothing;
  return inv.cookbook_id;
end;
$$;

grant execute on function public.accept_invite(text) to authenticated;

-- ────────────────────────────────────────────────────────────────
-- Cookbook RPCs (SECURITY DEFINER — sidesteps RLS for owner-bound writes)
-- ────────────────────────────────────────────────────────────────

-- Create a cookbook owned by the calling user.
create or replace function public.create_cookbook(
  p_name  text,
  p_emoji text,
  p_color text
)
returns public.cookbooks
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_result public.cookbooks;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  insert into public.cookbooks (name, emoji, color, owner_id)
  values (p_name, p_emoji, p_color, v_uid)
  returning * into v_result;

  return v_result;
end;
$$;

grant execute on function public.create_cookbook(text, text, text) to authenticated, anon;

-- Delete a cookbook (owner only). Cascades to members + recipes via FKs.
create or replace function public.delete_cookbook(p_cookbook_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select owner_id into v_owner
  from public.cookbooks
  where id = p_cookbook_id;

  if v_owner is null then
    raise exception 'Cookbook not found';
  end if;

  if v_owner <> v_uid then
    raise exception 'Only the owner can delete this cookbook';
  end if;

  delete from public.cookbooks where id = p_cookbook_id;
end;
$$;

grant execute on function public.delete_cookbook(uuid) to authenticated, anon;

-- ────────────────────────────────────────────────────────────────
-- Row Level Security
-- ────────────────────────────────────────────────────────────────
alter table public.profiles         enable row level security;
alter table public.cookbooks        enable row level security;
alter table public.cookbook_members enable row level security;
alter table public.recipes          enable row level security;
alter table public.saved_recipes    enable row level security;
alter table public.invites          enable row level security;

-- profiles: anyone authenticated can read; users update their own
drop policy if exists "profiles_read"   on public.profiles;
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_read"   on public.profiles for select to authenticated using (true);
create policy "profiles_update" on public.profiles for update to authenticated using (auth.uid() = id);

-- Helper: check membership without triggering RLS (avoids infinite recursion in policies)
create or replace function public.is_cookbook_member(cb_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.cookbook_members
    where cookbook_id = cb_id and user_id = auth.uid()
  );
$$;

grant execute on function public.is_cookbook_member(uuid) to authenticated;

-- cookbooks: visible if you're a member; only owner can update/delete; any logged-in user can insert (they become owner)
drop policy if exists "cookbooks_select" on public.cookbooks;
drop policy if exists "cookbooks_insert" on public.cookbooks;
drop policy if exists "cookbooks_update" on public.cookbooks;
drop policy if exists "cookbooks_delete" on public.cookbooks;
create policy "cookbooks_select" on public.cookbooks for select to authenticated
  using (public.is_cookbook_member(id));
create policy "cookbooks_insert" on public.cookbooks for insert to authenticated
  with check (owner_id = auth.uid());
create policy "cookbooks_update" on public.cookbooks for update to authenticated
  using (owner_id = auth.uid());
create policy "cookbooks_delete" on public.cookbooks for delete to authenticated
  using (owner_id = auth.uid());

-- cookbook_members: read your own row + read other members of cookbooks you're in
drop policy if exists "members_select" on public.cookbook_members;
drop policy if exists "members_insert" on public.cookbook_members;
drop policy if exists "members_delete" on public.cookbook_members;
create policy "members_select" on public.cookbook_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_cookbook_member(cookbook_id)
  );
create policy "members_insert" on public.cookbook_members for insert to authenticated
  with check (user_id = auth.uid());
create policy "members_delete" on public.cookbook_members for delete to authenticated
  using (user_id = auth.uid());

-- recipes: visible if you're a member of the cookbook; insert if you're a member; update/delete if you wrote it
drop policy if exists "recipes_select" on public.recipes;
drop policy if exists "recipes_insert" on public.recipes;
drop policy if exists "recipes_update" on public.recipes;
drop policy if exists "recipes_delete" on public.recipes;
create policy "recipes_select" on public.recipes for select to authenticated
  using (public.is_cookbook_member(cookbook_id));
create policy "recipes_insert" on public.recipes for insert to authenticated
  with check (public.is_cookbook_member(cookbook_id));
create policy "recipes_update" on public.recipes for update to authenticated
  using (author_id = auth.uid());
create policy "recipes_delete" on public.recipes for delete to authenticated
  using (author_id = auth.uid());

-- saved_recipes: each user manages their own
drop policy if exists "saved_select" on public.saved_recipes;
drop policy if exists "saved_insert" on public.saved_recipes;
drop policy if exists "saved_delete" on public.saved_recipes;
create policy "saved_select" on public.saved_recipes for select to authenticated using (user_id = auth.uid());
create policy "saved_insert" on public.saved_recipes for insert to authenticated with check (user_id = auth.uid());
create policy "saved_delete" on public.saved_recipes for delete to authenticated using (user_id = auth.uid());

-- invites: creator can read theirs; anyone authenticated can read by code (so they can accept). For simplicity, allow read of any non-expired invite for authenticated users.
drop policy if exists "invites_select" on public.invites;
drop policy if exists "invites_insert" on public.invites;
drop policy if exists "invites_delete" on public.invites;
create policy "invites_select" on public.invites for select to authenticated using (true);
create policy "invites_insert" on public.invites for insert to authenticated
  with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.cookbook_members m
      where m.cookbook_id = invites.cookbook_id and m.user_id = auth.uid()
    )
  );
create policy "invites_delete" on public.invites for delete to authenticated using (created_by = auth.uid());
