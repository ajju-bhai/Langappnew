# WordTrail public API (contract for screen authors)

Import with the `@/` alias (`@/*` -> `src/*`). Build screens ONLY from what is listed here.
Do not edit `src/core`, `src/state`, `src/ui/theme.tsx`, `app/_layout.tsx`, `app/index.tsx`, `app/welcome.tsx`.
Kids screens go in `app/kids/`, adult/teen screens in `app/adult/`. Add shared screen components under
`src/ui/kids/` or `src/ui/adult/` (new files only).

## Routes
| Route | Owner |
|---|---|
| `/` (`app/index.tsx`) | foundation: redirects no profile -> `/welcome`, `kids` -> `/kids`, `teen`/`adult` -> `/adult` |
| `/welcome` | foundation: who's learning, course, name, goal, daily minutes; creates profile and `router.replace`s to `/kids` or `/adult` |
| `/kids/*` | kids agent. `app/kids/_layout.tsx` is a plain `Stack` (headerShown false); replace its TODO, keep the Stack |
| `/adult/*` | adult agent. `app/adult/_layout.tsx` same. Teen profiles (`track: 'teen'`) also land here |

Suggested: `index.tsx` (home path), `lesson/[lessonId].tsx`, `review.tsx`, `settings.tsx` (use the parent gate on kids settings).
Look up lessons with `findLesson(course, lessonId)` (below) from the route param.

## Theme (`@/ui/theme`)
- `Theme` `{ name:'kids'|'adult', colors, fonts, radius, spacing, minTouch, text }`
  - colors: `bg bgAlt surface ink inkMuted primary primaryShadow onPrimary secondary secondaryShadow success successShadow danger border deep star`
  - fonts: `heading headingBold body bodyMedium bodyBold` (loaded font family names; kids = Baloo 2, adult = Space Grotesk headings + Inter body)
  - `radius {sm md lg pill}`, `spacing {xs sm md lg xl}`, `minTouch` (kids 64, adult 48), `text {caption body title display}`
- `kidsTheme`, `adultTheme`, `themeForTrack(track)`, `ThemeProvider({theme, children})`, `useTheme()`.
- The root layout already wraps everything in the right theme for the active profile. Always read colours/fonts from `useTheme()`.

## Components (`@/ui/components`)
| Component | Props |
|---|---|
| `ChunkyButton` (kids 3D button, min 64dp, haptic) | `label, onPress, tone?: 'primary'\|'secondary'\|'success', disabled?, icon?: ReactNode, style?, accessibilityLabel?` |
| `Button` (adult flat) | `label, onPress, variant?: 'primary'\|'secondary'\|'ghost', disabled?, loading?, style?` |
| `ProgressBar` | `value: 0..1, height?, color?, style?` |
| `Card` | `children, onPress?, selected?, style?, accessibilityLabel?` |
| `IconButton` | `icon: string\|ReactNode, onPress, accessibilityLabel, size?, tone?: 'primary'\|'secondary'\|'plain', style?` |
| `AudioButton` (expo-speech) | `text, language (BCP-47, use useCourse().ttsLocale), rate?, size?=72, style?`. Default rate 0.85 on kids theme, 1 on adult |
| `StarRow` | `stars, max?=3, size?=28` |

Speech helpers (`@/ui/speech`): `speak(text, {language, rate?, pitch?, onDone?})`, `stopSpeaking()`, `KIDS_SPEECH_RATE = 0.85`.
Call `speak` yourself for auto-play on exercise start.

## Illustrations (`@/ui/illustrations`)
`<Illustration id="sun" size={120} />`. Unknown ids render a "?" placeholder. Ids: `sun apple tiger pig igloo nest cat dog map hen pin sat red blue green yellow num1..num5 owl kid`.
Also exported: `ILLUSTRATION_COMPONENTS`, and the individual components (`Sun`, `Owl`, `KidAvatar`, ...). `owl` is the mascot (Ollie), `kid` the avatar.
Registry of ids/labels (core): `ILLUSTRATIONS`, `illustrationLabel(id)`, `hasIllustration(id)`.

## State hooks (`@/state/hooks`, all need `AppStoreProvider`, already in root layout)
- `useProfiles()` -> `{ ready, profiles, activeProfileId, addProfile(input, makeActive=true), setActiveProfile(id|null), updateProfile(id, patch), removeProfile(id) }`
- `useActiveProfile()` -> `UserProfile | null`
- `useProgress()` -> `{ progress: Progress, streakNow: number, recordLesson(lessonId, summary, words?), awardSticker(stickerId) }`
  - `recordLesson` updates xp, best stars/accuracy, wordsKnown AND the streak (uses device timezone). Call once when a lesson finishes.
  - `streakNow` already accounts for a missed day (0 if broken).
- `useCourse()` -> `{ course, units: Unit[] (all levels flattened in order), ttsLocale } | null`
- `useCoursePath()` -> `useCourse()` fields + `{ unlockedFlags: boolean[] (per units index), next?: {unitIndex, lessonId} }` or null
- `useSrs()` -> `{ cards: SrsCard[], addWords(ids), review(cardId, grade), getDue(now?) }`. Seed with `addWords(lesson.words ?? [])` after a lesson.
- `useAppStore()` -> `{ state, dispatch }` (escape hatch). Helpers: `tzOffsetMinutesEast()`, `newId(prefix)`.

`AppStoreProvider` props: `storage?: StorageAdapter`, `sync?: SyncAdapter`.
Sync seam (`@/state/sync`): `SyncAdapter {push, pull}`, `NoopSyncAdapter`, `OutboxItem`, `OutboxOp`, `enqueue`, `ackOutbox`.
Storage seam (`@/state/storage`): `StorageAdapter {getItem,setItem,removeItem}`, `asyncStorageAdapter`, `createMemoryStorage()`.

## Core (`@/core`, pure TS)

### Content model (`@/core/content/types`)
`AgeTrack = 'kids'|'teen'|'adult'`, `CefrLevel = 'PRE_A1'|'A1'|...|'C2'`, `GoalTag = 'travel'|'work'|'exam'|'everyday'`.
`Course {id,title,track,sourceLang,targetLang,levels}` > `Level {id,cefr,title,units}` > `Unit {id,title,goalTags,imageId?,lessons}` > `Lesson {id,title,words?,exercises}`.
`flattenUnits(course)`, `flattenLessons(course)`, `findLesson(course, lessonId)`. `ContentPack {manifest{id,version,title}, languages, courses, lexemes?}`, `Language {code,name,nativeName,ttsLocale}`, `Lexeme`.

`Exercise` is a discriminated union on `type` (every exercise also has `id` and optional `translation`):
| type | fields | answer to send |
|---|---|---|
| `letter_trace` | `letter, strokes: string[] (SVG path "M..." in a 300x330 box, draw order), word, imageId` | `answer.trace(coverage 0..1)`; pass at >= 0.6 |
| `picture_match` | `promptWord, audioText, options: {imageId,label}[], answerIndex` | `answer.index(i)` |
| `listen_tap` | `audioText, options: {imageId,label}[], answerIndex` (show NO text, just play audio) | `answer.index(i)` |
| `sound_discrimination` | `audioText, options: string[], answerIndex, hint?` | `answer.index(i)` |
| `multiple_choice` | `prompt, options: string[], answerIndex, explanation?` | `answer.index(i)` |
| `translate_tiles` | `source, answer: string[], distractors: string[]` (shuffle answer+distractors into tiles) | `answer.tiles(tokensInPlacedOrder)` |
| `cloze` | `sentenceWithBlank` (contains `___` once), `answer, options?` (options => tap, else type) | `answer.text(str)` |
| `type_answer` | `prompt, acceptedAnswers: string[], exact?` | `answer.text(str)` |
| `conversation_scenario` | `title, turns: {speaker:'npc'\|'user', text, translation?, choices?: {text,correct,feedback}[]}[]` (user turns with `choices` are the ones to answer; their `text` is empty) | `answer.picks([choiceIndexPerChoiceTurnInOrder])` |
| `grammar_note` | `title, markdown` (supports `**bold**`, `*italic*`, `- ` bullets, blank-line paragraphs) | `answer.ack()` (not scored) |

`conversation_scenario` UI tip: show turns progressively; after each pick call `gradeConversationChoice(ex, choiceTurnIndex, pick)` for instant feedback, collect picks, then send `answer.picks(...)` once at the end.

Unknown future exercise types: the engine skips them (`isKnownExercise`); never render an exercise without first running it through the session.

Validation: `validatePack(pack): {ok, errors[], warnings[]}`. Packs: `ALL_PACKS`, `getCourse(id)`, `allCourses()`, `coursesForTrack(track)`, `getLanguage(code)`, `ttsLocaleFor(course)`.
Bundled course ids: `en-kids`, `en-adult`, `es-adult`. To find a lesson from a route param:
```ts
const lesson = findLesson(course, lessonId);
```

### Engine (`@/core/engine`)
```ts
const [s, dispatch] = useReducer(sessionReducer, initialSession);
dispatch({ type: 'start', lesson });                 // skips unknown types, grammar_note included in queue
const ex = currentExercise(s);                       // undefined unless s.status==='active'
dispatch({ type: 'answer', answer: answer.index(2) });  // only valid when s.phase==='question'
// s.phase==='feedback', s.lastResult: {correct, feedback, correctAnswer?, near?}
dispatch({ type: 'next' });                          // advances or finishes
dispatch({ type: 'finish' });                        // early exit
// s.status==='finished' -> s.summary: {total, correct, accuracy, xp, stars 0-3, skipped, mistakes[]}
sessionProgress(s)                                   // 0..1 for ProgressBar
```
Then: `recordLesson(lesson.id, s.summary, lesson.words)` from `useProgress()`.
Scoring: xp = 10 per correct + 10 bonus if perfect; stars: >=90% 3, >=70% 2, >=50% 1, else 0. `grammar_note` is never scored.
`gradeAnswer(exercise, answer): GradeResult` is also exported for custom flows. Answer constructors: `answer.index/text/tiles/trace/picks/ack`.
Text helpers: `normalizeText`, `matchAnswer`, `levenshtein`, `stripAccents`. type_answer tolerance: case, punctuation, curly quotes, contractions, missing accents; edit distance 1 for normalised answers longer than 5 chars (`near: true` flags that). `exact: true` disables the typo tolerance.

### Progress model
`UserProfile {id,name,track,ageBand:'4-8'|'9-15'|'16+',courseId,goal?,dailyMinutes?,avatar,createdAt}`
`Progress {completedLessons: Record<lessonId, {stars,accuracy,attempts,completedAt}>, stars, xp, streak:{count,lastDayUTC}, stickers: string[], wordsKnown: string[]}`
Pure functions: `emptyProgress`, `updateStreak(progress, nowUTC, tzOffsetMinutesEast)`, `currentStreak`, `practisedToday`, `localDay`, `recordLessonResult`,
`awardSticker(progress,id)`, `awardNextSticker(progress)` (returns `{progress, sticker?}`), `STICKERS: {id,label,imageId}[]`,
`isUnitUnlocked(units, unitIndex, progress)` (alias `unlocked`), `isUnitCompleted`, `unitAccuracy`, `unitCompletion(unit, progress)`, `nextLesson(units, progress)`.
Unlock rule: unit 0 open; unit N open when unit N-1 is fully completed OR its average best accuracy over attempted lessons >= 80%, and N-1 is itself unlocked.
Timezone: offsets are minutes EAST of UTC (IST = +330). Use `tzOffsetMinutesEast()`.
Stickers: award on achievements (e.g. `awardNextSticker` on a 3-star lesson via `awardSticker(sticker.id)` from `useProgress`).

### SRS (`@/core/srs`)
`SrsCard {id,ease,intervalDays,due,reps,lapses,lastReviewed?}`, `Grade = 'again'|'hard'|'good'|'easy'`, `createCard(id, now)`, `review(card, grade, now)`, `dueCards(cards, now)`, `isKnown(card)`. All times are UTC epoch ms.

### Parent gate (`@/core/engine`)
`generateChallenge(rng = Math.random) -> {question, answer}`, `checkChallenge(challenge, input: string|number) -> boolean`, `mulberry32(seed)`.
Use before: leaving the kids area, settings, external links, switching profile.

## Gotchas
- Fonts must be referenced via `theme.fonts.*` names (loaded in the root layout).
- `TextInput` in kids screens: use `theme.minTouch` height.
- All speech: pass `useCourse().ttsLocale` as `language` (e.g. `en-US`, `es-ES`).
- The RN/Expo code in `src/ui`, `src/state/{AppStore,hooks,storage}.ts(x)` and `app/` could not be type-checked or run in the build sandbox (no network, no RN types). Run `npx tsc --noEmit` after `npm install` and fix anything small.

## Adult track (`app/adult/**`, `src/ui/adult/**`)
Routes: `/adult` (Learn), `/adult/review`, `/adult/speak`, `/adult/progress` (tabs); hidden stack routes `/adult/lesson/[lessonId]` (id is `encodeURIComponent`-ed) and `/adult/complete` (params `lessonId`, `summary` = JSON `SessionSummary`).
- The lesson player runs `sessionReducer` and navigates with `router.replace` to `/adult/complete` when finished. **`complete.tsx` is the only place that calls `recordLesson(lesson.id, summary, lesson.words)` (once, ref-guarded) and `addWords(lesson.words)` (only when stars >= 1).** Leaving a lesson early records nothing.
- SRS card ids are the lesson `words` strings themselves; review shows the word, speaks it, and on flip shows an example sentence found in the same lesson plus the lesson name (no stored meanings in the data model yet).
- Daily goal: no minutes are tracked, so it is lessons completed today (by `completedAt`, local day) vs `round(dailyMinutes / 5)` lessons (min 1). The 7-day chart uses each lesson's latest `completedAt` only (progress keeps no history).
- "Reset progress" has no dedicated action: it dispatches `removeProfile` then `addProfile` with the same profile object (same id) through `useAppStore`. "Switch profile" calls `setActiveProfile(null)` then `router.replace('/welcome')`.
- Pure helpers (tested in `tests/adult.test.ts`, included via `tsconfig.core.json` -> `src/ui/adult/logic`): `markdown.ts` (`parseMarkdown`, `parseInline`; supports headings, paragraphs, bullets, tables, bold/italic), `tiles.ts`, `cloze.ts`, `conversation.ts` (`conversationCursor`), `path.ts` (`cefrLadder`, `orderedOpenLessons` goal-first ordering, `last7Days`, `nextIntervalLabel`, `conversationScenarios`, ...). These use relative imports only; keep them free of RN imports.
- Shared UI: `src/ui/adult/icons.tsx` (SVG icons), `kit.tsx` (Pill, Ring, SpeakButton, RowCard, ...), `exercises/` (`ExerciseView` dispatches by type; props `{exercise, locale, locked, onAnswer(Answer|null), result?}`; key by exercise id).
- Conversation "Hold to speak" is a placeholder (TODO v2 speech recognition). `letter_trace` is not drawn on the adult track (auto-passes via a Continue button).

## Kids track (`app/kids/*`, `src/ui/kids/*`)
Routes: `/kids` (adventure map), `/kids/lesson/[lessonId]`, `/kids/complete`, `/kids/stickers`, `/kids/parent`. `app/kids/_layout.tsx` wraps a Stack in `ThemeProvider kidsTheme`; lesson/complete have swipe-back disabled.

- **Map** (`index.tsx`): all units of `useCoursePath()` in one vertical scroll. Node states: `done` (completed), `current` (`path.next`, pulsing + speech bubble), `open` (first unfinished lesson of any other unlocked unit), `locked` (everything else; tapping it only speaks a hint). Unit unlocking is `unlockedFlags` from core. Auto-scrolls to the current node. Bottom nav (`BottomNav`): Map, Stickers, Grown-ups.
- **Lesson player**: filters `lesson.exercises` with `isKidsExercise` (letter_trace, picture_match, listen_tap, sound_discrimination, multiple_choice, grammar_note) BEFORE `dispatch({type:'start'})`, so unsupported types are never graded. Each exercise view (`src/ui/kids/exercises`) gets `{exercise, onSubmit(answer, meta?)}` and is mounted with `key={exercise.id}`.
  - Choice exercises (`useChoiceRound`): wrong tap = shake + "Try again!" voice, child retries; after 2 wrong taps the right card pulses. Only the final correct tap submits; if there was an earlier wrong tap the FIRST wrong index is submitted (engine records the mistake) and `meta.retried` makes the sheet say "You found it!".
  - `LetterTrace`: coverage via `src/ui/kids/traceMath.ts` (pure, tested in `tests/kidsTrace.test.ts`, listed in `tsconfig.core.json`). Auto-submits at >= 0.9 coverage; "Done" submits at >= 0.6 (`TRACE_PASS_COVERAGE`), otherwise gives one more try, then submits whatever coverage it has (graded wrong). `traceCoverage` = recall of guide samples within 26 units, scaled down when < 50% of the ink is near the guide (anti-scribble).
  - On `status === 'finished'` the lesson screen calls `recordLesson(lesson.id, summary, lesson.words)` exactly once, `useSrs().addWords(lesson.words)`, then `router.replace('/kids/complete', {lessonId, stars, xp, correct, total, prevBest})`. Closing (X / Android back) asks via `ConfirmModal` and leaves WITHOUT recording.
- **Complete**: does not call `recordLesson`. Awards `awardNextSticker` + `awardSticker(id)` only when `stars === 3 && prevBest < 3` (no sticker farming by replays).
- **Parent gate** (`parent.tsx`): `generateChallenge`/`checkChallenge` with an on-screen `NumberPad`; wrong answer -> new challenge. Panel: progress stats, daily limit stored in `profile.dailyMinutes` via `updateProfile` (stored only, NOT enforced yet), profile switch (`setActiveProfile` + `router.replace('/')`), "Add or change learner" -> `/welcome`, reset progress.
  - Reset progress = `removeProfile(id)` + `addProfile(sameFields)` (the store has no clear-progress action), so the profile id changes and SRS cards/stickers are cleared too.
- Reusable kids components (`src/ui/kids`): `SpeakerButton`, `PictureCard`, `FeedbackSheet`, `ConfirmModal`, `Confetti`, `NumberPad`, `BottomNav`, `PathNode`/`SpeechBubble`, `MapBackground`, `icons` (SVG icon set), `useKidsSpeech()` (`say` = English UI voice, `sayWord` = course ttsLocale).
- Spoken UI prompts ("Great job!", "Try again!") use `UI_LOCALE = 'en-US'`; course words use `useCourse().ttsLocale`.
