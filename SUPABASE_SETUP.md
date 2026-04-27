# Supabase setup — one-time, ~10 minutes

This is what you do in the browser to provision your database. After this, the app code I wrote will just work.

## 1. Create a project

1. Go to https://supabase.com and click **Start your project**.
2. Sign up (GitHub or email — both fine, free).
3. Click **New project**.
4. Fill in:
   - **Name**: Cook Together
   - **Database password**: pick a strong one and save it somewhere safe (you won't normally need it, but you can't recover it)
   - **Region**: pick the closest to you
5. Click **Create new project** and wait ~1 minute for it to provision.

## 2. Grab your credentials

Once the project loads:

1. Click the gear icon (Settings) in the left sidebar.
2. Click **API**.
3. Copy two values to a notepad:
   - **Project URL** (looks like `https://abcdefg.supabase.co`)
   - **anon public** key (a long string starting with `eyJ…`)

These are safe to put in client-side code. The "service_role" key is the one you must never share — ignore it.

## 3. Create the `.env` file

In your `cookTogether` folder, create a file called exactly `.env` (with the leading dot) containing:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

Replace both values with what you copied. Save the file. **Restart `expo start`** after creating it (env vars are baked in at start time).

## 4. Run the schema

1. In the Supabase dashboard, click **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open `supabase/schema.sql` from this project, copy the whole thing, paste it into the editor.
4. Click **Run** (or press Ctrl+Enter).

You should see "Success. No rows returned." — that means it created the tables, RLS policies, and helper functions.

## 5. (Optional) Confirm signup without email verification

Supabase by default sends a confirmation email when someone signs up. For local testing you'll want to skip that:

1. **Authentication** → **Providers** → **Email**.
2. Toggle off **Confirm email**.
3. Save.

(Turn it back on when you're ready to ship — it prevents spam signups.)

## 6. Run the app

```
npm install --legacy-peer-deps
npx expo install --fix
npx expo start --clear
```

Sign up with any email + password (no real email needed if you turned off email confirmation). You're now using a real database.

## What got created

- **profiles** — one row per user, holds display name. Auto-created on signup via a database trigger.
- **cookbooks** — id, name, emoji, color, owner, created_at.
- **cookbook_members** — join table: which users belong to which cookbook, plus their role (`owner` / `member`).
- **recipes** — id, cookbook_id, title, time, servings, tags, ingredients, steps, author, created_at.
- **saved_recipes** — per-user list of recipe IDs they've hearted.
- **invites** — short codes that grant access to a cookbook. Stored, not just text.

Row Level Security is on for every table. Users can only see cookbooks they own or are members of, recipes inside those cookbooks, their own saved recipes, and invites they created. The policies are in `supabase/schema.sql` if you want to read them.

## Troubleshooting

- **"Invalid API key"** — double-check `.env`, especially that there's no trailing whitespace, and that you restarted `expo start` after creating it.
- **"new row violates row-level security policy"** — RLS is doing its job but you're missing a policy. Re-run `schema.sql`; it's idempotent (safe to run twice).
- **Can't sign up** — if you didn't turn off email confirmation, check your inbox for the link, or turn it off as in step 5.
