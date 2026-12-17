# WordTrail

An offline-first English, French, Hindi, Tamil, German and Japanese learning app for Android, built with Expo SDK 52, React Native, TypeScript (strict) and expo-router.
Three tracks, one engine. All lessons are data, so a new language is content plus a small rules file, not new screens.

## Features

- **French for every track.** Kids, young learners and adults all start French from the alphabet and its sounds (letters, accents, ou, on, an, eu and the other key spellings), then first words, then short phrases and conversations. French uses its own blue, violet and raspberry colours.
- **Hindi for every track.** Everyone starts from the Devanagari letters and vowel signs, then words, then everyday sentences, with saffron, magenta and teal colours. Typed answers work in Devanagari or English letters.
- **Tamil for every track.** Everyone starts from the Tamil letters, the pulli dot and the vowel signs, then words, then everyday sentences, with temple red, plum and green colours. Typed answers work in Tamil or English letters.
- **German for every track.** Everyone starts from the alphabet, ä, ö, ü and ß and the German letter teams, then words with der, die and das, then first conversations, with slate, red and gold colours. Typed answers also take ae, oe, ue and ss.
- **Japanese for every track.** Everyone starts from hiragana, then katakana, then first kanji, then words and everyday sentences, with indigo, crimson and plum colours. Typed answers work in kana, kanji or romaji, with or without spaces.
- **Spelling practice.** A Spelling bee for kids (hear the word, build it from letter tiles) and spelling practice for students and adults (type it, pick the right spelling, fill the gaps), in every language, with spaced review of missed words, stars and streaks.
- **Streaks with freezes.** A streak calendar shows every day practised; a streak freeze (a shield for kids) saves the streak on a missed day, and milestones like 7 days in a row are celebrated.
- **Daily quests.** Three small quests a day and a reward chest that holds a streak freeze or bonus XP (and a sticker for kids).
- **Family league.** A weekly board of everyone learning on the phone, with a trophy and medals, last week's winner and weeks won ("Family cup" for kids, where anyone who plays on 3 days gets a medal). Each learner can leave it in Settings.
- **Quick match and Speed round.** Match words to pictures (kids) or meanings (teens and adults) against the clock, using words met in lessons.
- **My words and Fix mistakes.** Teens and adults can search every word met in a course, see how well they know each one, practise the weakest, and replay recent wrong answers until they are fixed.
- **Fair XP.** Replays of a 3-star lesson pay half, practice has daily XP ceilings, and the league counts at most 300 XP a day.
- **One learner, many languages.** Each learner card holds all their languages, each with its own progress and level check. Add or switch a language from the home screen, the learner card or Settings. Learners can move between Kids, Young learner and Adult, and duplicate records can be joined.
- Three tracks with their own look, pace and content
  - **Kids (about 4 to 10):** letters and sounds (K1), blending (K2), sight words and first vocabulary (K3), simple sentences (K4). Picture and audio led, letter tracing, stickers (40 to collect), a grown-up area behind a parent gate with a daily time limit and skip controls.
  - **Young learners (about 11 to 17):** four levels of grammar, vocabulary, reading, listening and writing (T1 to T3 available, T4 announced).
  - **Adults (18 and up):** CEFR path A1 to C1 with goal-based units (everyday, work, travel, exam).
- 25 exercise types, from picture match and tracing to dictation, conversation scenarios, essays and guided writing.
- Speaking practice with on-device or Android speech recognition, always with a "say it and self-check" fallback.
- Writing studio with an offline grader and a report (grammar, spelling, register, cohesion).
- Placement test, unit test-outs and level skips, spaced-repetition review, streaks, daily goals, certificates.
- Light and dark themes, three text sizes, reduced-motion support.
- Progress is stored on the phone. Nothing is uploaded.

## Install the APK

Every push to `main` builds a release APK with GitHub Actions.

1. Open the **Releases** page of this repository and pick the newest `build-N` release.
2. Download `WordTrail-N.apk` on your Android phone.
3. Open the file and allow "Install unknown apps" for your browser or file manager when asked.
4. Open WordTrail and follow the short setup (who is learning, language, name, goal).

If a build fails, a `log-N` pre-release is published with `build.log` for debugging.
The APK is signed with the debug key, which is fine for sideloading but not for Google Play.

## Develop

```bash
npm install
npx expo install --fix
npx expo start                 # Expo Go works for everything except speech recognition
npm run typecheck              # tsc --noEmit
npm run test:core              # pure-logic tests, about 3 seconds
```

CI runs the core tests, `tsc --noEmit`, a JS bundle check (`expo export`), `expo prebuild` and `gradlew assembleRelease`.

## Project layout

- `app/` expo-router routes: `onboarding/`, `learn/` (teen and adult), `kids/` (with `kids/parent/`), `lesson/`, `placement/`, `write/`
- `src/core/` pure TypeScript with no React: content model and packs, validator, grading, session, progress, SRS, placement, speech scoring, writing grader
- `src/design/` tokens, themes and contrast rules
- `src/components/` shared UI kit; `src/exercises/` the lesson player and exercise views; `src/features/` screens by area
- `src/speech/` text to speech and the speech recognition wrapper
- `src/state/` store, persistence, v1 to v2 migration
- `docs/` plan, phase notes and design; `CONTRACTS.md` the public API for screen authors
- `assets/brand/mark.svg` the logo; the PNGs in `assets/` are rendered from it

## Add French (or any language) as content

A new language needs data, not new screens. `src/core/content/packs/fr/` is the full French example and `tests/fixtures/frenchMini.ts` a tiny one.

1. **Language rules.** Add `src/core/lang/<code>.ts` exporting a `LangData` (see `fr.ts`): contraction rules, number words, stopwords, linking words, a phonetic key for speech matching. Register it in `src/core/lang/index.ts` with `registerLang`. Anything you leave empty falls back to safe defaults.
2. **Content pack.** Create `src/core/content/packs/fr/` and export a `ContentPack`: a manifest, `languages: [{ code: 'fr', name: 'French', nativeName: 'Francais', ttsLocale: 'fr-FR' }]`, and one or more `courses` with `track`, `sourceLang`, `targetLang`, levels, units and lessons. Use the builders in `packs/en/builders.ts` (`buildLevel`, `unit`, `lesson`, `ex.*`) so ids stay deterministic.
3. **Register it.** Add the pack to `ALL_PACKS` in `src/core/content/packs/index.ts`. `courseFor(track, lang)` then finds it, and the language shows up in the setup language step and the Settings language switch (add a card for it in `LANGUAGE_OPTIONS`).
4. **Check it.** Run `validatePack(pack)` in a test (see `tests/french.test.ts`) and `npm run test:core`. Add a volume check for the new course in `tests/volume.test.ts`.
5. **Speech.** Set `ttsLocale` to a locale Android TTS supports. Speech recognition follows the same locale; offer the offline model download in Settings.

## Maestro end-to-end flows

```bash
maestro test .maestro/         # needs an emulator or phone with the APK installed
```

Flows cover kids onboarding, the parent gate (also by deep link `wordtrail://kids/parent/gate`) and adult onboarding.

## Known limits

- Teen level T4 and some B2/C1 units are announced but not written yet; they show as "coming soon".
- Speech recognition needs Google speech services on the phone; without them the app falls back to self-assessment.
- Kids lessons play on the shared `/lesson` route, so the daily time limit overlay covers the kids area but a lesson already in progress is not interrupted.
