# Phase 2 — User Setup Required

Before the Supabase features work, complete these steps:

## Step 1: Create Supabase Project
1. Go to https://supabase.com/dashboard
2. Click **New Project** — choose any name and region
3. Wait for the project to provision (~2 min)

## Step 2: Add Environment Variables
1. In Supabase Dashboard → **Project Settings** → **API**
2. Copy **Project URL** → add to `.env.local` as `NEXT_PUBLIC_SUPABASE_URL`
3. Copy **anon public** key → add to `.env.local` as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Your `.env.local` should look like:

```
GROQ_API_KEY=gsk_...your existing key...
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJ...
```

## Step 3: Run the Schema
1. In Supabase Dashboard → **SQL Editor** → **New Query**
2. Paste the full contents of `supabase/schema.sql`
3. Click **Run** — you should see "Success"

## Step 4: Verify
After completing the above, run `npm run dev` — the app should load the login screen.
