# Hussle 📖

Save posts from Instagram, LinkedIn, Medium, X, YouTube — actually read them. Track progress, earn XP, build streaks.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | comes with Node |
| Expo Go (phone) | latest | App Store / Play Store |

No Android Studio needed for development — Expo Go on a real device is enough.

---

## Step 1 — Clone & Install

```bash
cd hussle
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` required because expo-share-intent has peer dep conflicts with React 19.

---

## Step 2 — Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Pick a name, set a strong DB password, choose a region close to you
3. Wait ~2 min for project to provision
4. Go to **Project Settings → API**
5. Copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (long JWT string)

---

## Step 3 — Configure Environment

Create `.env.local` in project root:

```bash
# .env.local
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> File must be named `.env.local` (not `.env`). Expo reads `EXPO_PUBLIC_*` vars automatically.

---

## Step 4 — Run Database Migration

1. In Supabase dashboard → **SQL Editor** → **New query**
2. Copy entire contents of [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql)
3. Paste and click **Run**
4. Should see: `Success. No rows returned`

This creates all tables: `profiles`, `posts`, `categories`, `post_categories`, `user_badges`, `activity_log` — plus RLS policies and triggers.

---

## Step 5 — Disable Email Confirmation (Dev Only)

By default Supabase requires email confirmation before login works. Disable for development:

1. Supabase dashboard → **Authentication → Providers → Email**
2. Toggle **Confirm email** OFF
3. Save

> Re-enable this before shipping to production.

---

## Step 6 — Deploy Edge Function (for URL metadata)

Install Supabase CLI:

```bash
npm install -g supabase
```

Login and link project:

```bash
supabase login
supabase link --project-ref your-project-id
```

Deploy the fetch-metadata function:

```bash
supabase functions deploy fetch-metadata
```

> Find `your-project-id` in Supabase dashboard URL: `supabase.com/dashboard/project/YOUR-ID`

**Without this step:** App still works, but saving a URL won't show title/image preview — just the raw URL.

---

## Step 7 — Start the App

```bash
npx expo start --tunnel
```

`--tunnel` routes traffic through ngrok — works even if phone and PC are on different networks.

Then:
- **Android:** Open Expo Go → scan QR code
- **iOS:** Open Camera app → scan QR code → tap notification

---

## Step 8 — Create Account & Test

1. Tap **Sign up** on login screen
2. Enter email + password (min 6 chars)
3. Login
4. Go to **+** tab → paste any URL (e.g. a LinkedIn post)
5. Tap **Save Post** → should see +10 XP alert
6. Go to **Home** → post appears in queue
7. Tap post → **Mark as Read** → +50 XP

---

## Common Errors

### Blank screen on launch
Supabase env vars missing or wrong. Check `.env.local` has correct URL and key. Restart dev server after editing env file:
```bash
# Stop server, then:
npx expo start --tunnel --clear
```

### "Invalid API key" or 401 errors
Anon key copied wrong. Make sure you copied the **anon public** key, not the `service_role` key.

### "relation does not exist" errors
Migration not run. Redo Step 4.

### URL preview not loading
Edge function not deployed. Redo Step 6. App still saves URL without preview.

### "Could not connect to server" in Expo Go
Phone can't reach dev server. Use `--tunnel` flag (Step 7).

### Login succeeds but redirects back to login
Email confirmation still enabled. Redo Step 5.

### `npm install` fails with peer dep errors
Add `--legacy-peer-deps`:
```bash
npm install --legacy-peer-deps
```

---

## Project Structure

```
app/
  (auth)/          # Login + signup screens
  (tabs)/          # Main 5-tab navigation
    index.tsx      # Home — reading queue
    library.tsx    # All saved posts, search, filter
    add.tsx        # Paste URL to save
    progress.tsx   # XP, streak, badges
    settings.tsx   # Categories, account
  post/[id].tsx    # Post detail

components/        # PostCard, XPBar, StreakWidget, CategoryBadge
constants/         # theme.ts, platforms.ts, badges.ts
hooks/             # usePosts.ts, useRewards.ts
lib/               # supabase.ts, metadata.ts, database.types.ts
stores/            # postStore.ts (Zustand), userStore.ts
supabase/
  functions/fetch-metadata/   # Deno edge function
  migrations/001_init.sql     # Full DB schema
```

---

## XP & Rewards

| Action | XP |
|--------|----|
| Save a post | +10 |
| Mark as read | +50 |
| Daily streak | +25/day |
| Earn a badge | +200 |
| Read 5 posts in one day | +100 bonus |

Level up every 500 XP. 9 badges to earn (First Save, Bookworm, On Fire, etc.)

---

## Supabase Tables Quick Reference

| Table | Purpose |
|-------|---------|
| `profiles` | XP, streak, user info |
| `posts` | All saved URLs with metadata |
| `categories` | User-created tags |
| `post_categories` | Junction: post ↔ category |
| `user_badges` | Earned badges |
| `activity_log` | XP history |

---

## Dev Tips

- **Hot reload:** Shake device → Reload (or press `r` in terminal)
- **Clear cache:** `npx expo start --tunnel --clear`
- **View logs:** Terminal where `expo start` runs, or Expo Go dev menu → Open JS Debugger
- **Test without Supabase:** App shows login screen and handles all errors gracefully; won't crash
# hussle
