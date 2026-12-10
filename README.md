# WordTrail

Language learning app for Android (Expo SDK 52, React Native, TypeScript strict, expo-router).
Kids (4-8), young learners (9-15) and adults (16+), content-driven so new languages are data-only.

## Setup

```bash
npm install
npx expo install --check   # optional: align versions with the installed Expo SDK
npx expo start             # press "a" for an Android emulator, or scan the QR code with Expo Go
```

## Pure-logic tests (no React Native needed)

```bash
npm run test:core          # tsc -p tsconfig.core.json && node --test "dist-test/tests/*.test.js"
```

All logic in `src/core/**` (content model, validator, SRS, grading, session, progress, parent gate)
and `src/state/reducer.ts` + `src/state/sync.ts` is free of React/Expo imports and is tested this way.

## Build an APK

```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview      # installable APK (internal distribution)
eas build -p android --profile production   # AAB for Google Play
```

## Layout

- `app/` expo-router routes (`welcome`, `kids/`, `adult/`)
- `src/core/` pure TypeScript: content, packs, SRS, engine
- `src/ui/` theme, components, SVG illustrations
- `src/state/` store, hooks, storage + sync seams
- `CONTRACTS.md` the public API for screen authors

Replace the placeholder images in `assets/` (icon, adaptive-icon, splash) before publishing.

## First run on your Android phone (step by step)

1. Install Node.js 20+ on your laptop, then in this folder run `npm install` and `npx expo install --fix` (aligns package versions with the Expo SDK).
2. Run `npm run typecheck`. This project was written without network access, so fix any small type errors it reports before going further.
3. Quick look: install **Expo Go** from the Play Store, run `npx expo start`, scan the QR code.
4. Real install: `eas build -p android --profile preview`. When the build finishes, open the link on your phone, download the APK and tap Install (allow "install unknown apps" once).

## Mobile end-to-end tests (Maestro)

```bash
maestro test .maestro/            # needs an emulator or phone with the preview build installed
```

Flows: kids onboarding, parent gate (wrong answer stays locked), adult onboarding with travel goal.
Selectors are text-based; add `testID`s if a flow is flaky.

## What's in this slice / what's next

- Done: kids track (map, letter tracing, picture match, listen and tap, stickers, parent gate), adult track (CEFR path, lessons, conversation, SRS review, progress), English for Kids and Adults, Spanish A1 sample, offline storage.
- Next slice: Supabase accounts and sync (seam in `src/state/sync.ts`), admin CMS for content, placement test, speech scoring, Tamil/Hindi translations, Play internal testing.
