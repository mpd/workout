# Zero-Fuss PowerBlock Workout Tracker

Mobile-first guided workout app built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase** (with automatic `localStorage` fallback so you can test locally immediately with zero setup).

## What It Does
- **Start by setting 3 weights** (`Heavy Dual`, `Moderate Dual`, `Single Weight`) — remembered across sessions.
- **Zero-fiddle guided flow:** Block 1 → Pin Change 1 → Block 2 → Pin Change 2 → Block 3. Just tap the large **NEXT** button.
- **Reps + passive timer:** Clear rep/step targets for each set, auto-triggered rest countdown timers (45s / 60s / 75s) with optional chime, and a passive total workout timer.
- **Built-in form guides:** Minimalist SVG form diagrams, form checklist cues, and an optional **3-second slow lower** tempo pacer when an exercise feels light.
- **RDL mode toggle:** Switch between **2-Leg RDL** and **Kickstand RDL** (with left-leg-first reminders).
- **2x/week goal tracking:** Automatically counts completed full-body workouts this week.

## 1. Run Locally in Chrome
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in Chrome. For a phone-sized preview, open DevTools (`Cmd+Option+I`) and toggle the Device Toolbar (`Cmd+Shift+M`).

Everything works right away using browser `localStorage` until you add Supabase credentials.

## 2. Connect Free Supabase (Optional for Local, Recommended for Cloud Sync)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.
4. Create `.env.local` in the project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Restart `npm run dev`. The setup screen will show **"Cloud synced"** instead of **"Saved locally"**.

> **Note:** The starter RLS policies in `supabase/schema.sql` are intended for a personal single-user app. If you share the URL publicly or support multiple users, enable Supabase Auth and scope rows to `auth.uid()`.

## 3. Deploy to Vercel
1. Push this repo to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Environment Variables**.
4. Click **Deploy**.
5. On your phone, open the Vercel URL and choose **Add to Home Screen** for a full-screen app experience.
