-- Fix for: "infinite recursion detected in policy for relation cookbook_members"
-- Run this once in the Supabase SQL Editor on top of your existing schema.

-- ────────────────────────────────────────────────────────────────
-- Helper: check membership without triggering RLS (SECURITY DEFINER)
-- ────────────────────────────────────────────────────────────────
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

-- ────────────────────────────────────────────────────────────────
-- Replace the recursive policies with non-recursive versions
-- ────────────────────────────────────────────────────────────────
drop policy if exists "cookbooks_select" on public.cookbooks;
drop policy if exists "members_select"   on public.cookbook_members;
drop policy if exists "recipes_select"   on public.recipes;
drop policy if exists "recipes_insert"   on public.recipes;

create policy "cookbooks_select" on public.cookbooks for select to authenticated
  using (public.is_cookbook_member(id));

create policy "members_select" on public.cookbook_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_cookbook_member(cookbook_id)
  );

create policy "recipes_select" on public.recipes for select to authenticated
  using (public.is_cookbook_member(cookbook_id));

create policy "recipes_insert" on public.recipes for insert to authenticated
  with check (public.is_cookbook_member(cookbook_id));
