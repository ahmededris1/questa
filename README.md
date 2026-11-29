# Questa

Every lesson can be a quest. Teachers snap a worksheet and get a playable quest; students play it with hints from Nuri the owl; schools see adoption and set AI rules. Teachers don't need a school: independent teachers, tutors and clubs work the same way.

Built with Expo (React Native), so one codebase runs on iPhone, Android and the web.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with the Camera app (iPhone) or Expo Go (Android).

## Two modes

**Demo mode (default).** With no Supabase keys, everything is saved on the phone and a sample school is preloaded. On the welcome screen, tap Student, Teacher or School admin to look around. Demo codes: class `CLS-6A`, school `SCH-NOOR`.

**Cloud mode.** Real accounts, shared between phones.

1. Create a free project at [supabase.com](https://supabase.com).
2. In Supabase, open **SQL Editor**, paste all of `supabase/schema.sql`, and click **Run**.
3. For quick testing, turn off **Authentication → Sign In / Providers → Email → Confirm email**. Otherwise people confirm by email before their first sign-in.
4. Copy `.env.example` to `.env.local` and paste your **Project URL** and **anon public key** from **Project Settings → API**.
5. Restart `npx expo start`.

## How it's organised

```
src/
  app/                 Screens (file name = route)
    index.tsx          Welcome
    auth/              Sign up, sign in
    onboarding.tsx     First run per role (school optional for teachers)
    student/           Home, quest map, squad, me
    teacher/           Home, classes, insights, me
    admin/             School overview, AI safety rules
    class/             New class, class detail (code + roster)
    quest/[id].tsx     The quest player
    create.tsx         Snap-to-Quest
    join-class.tsx     Student enters a class code
    join-school.tsx    Teacher links to a school
  components/          Shared UI (Button, Text, Card, Field, tabs…)
  lib/
    types.ts           Data shapes and the Api interface
    api/local.ts       On-device backend (demo mode)
    api/cloud.ts       Supabase backend
    store.tsx          App state: useApp(), useMe()
    game.ts            XP, levels, streaks, codes
  theme/               Colors, fonts, spacing, images (matches the Figma file)
  data/quests.ts       Question sets for the demo and Snap-to-Quest
supabase/schema.sql    Tables, security rules, triggers
```

Screens only talk to `useApp()`. To change the backend, write another file that matches the `Api` interface in `lib/types.ts`.

## What's next

- **Real camera + AI for Snap-to-Quest.** Today the scan is simulated and uses ready-made question sets. Add `expo-camera`, send the photo to a Supabase Edge Function that calls an AI model, and save the questions it returns.
- **Teacher review of written answers.** "Show your thinking" questions.
- **Push reminders** for due quests and streaks (`expo-notifications`).
- **Store builds** with EAS: `npx eas build` (needs an Apple Developer account for iPhone).

## Checks

```bash
npm run typecheck
```
