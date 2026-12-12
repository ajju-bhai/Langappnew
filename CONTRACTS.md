# WordTrail public API (contract for Phase B agents), v2

Import with the `@/` alias (`@/*` -> `src/*`). `src/core` and the pure state files (`reducer`, `sync`, `migrate`, `selectors`) have no React/RN imports and are covered by `npm run test:core`. Do not edit them without updating tests.
Route names and screen ownership are in `docs/PLAN.md` section 2.

## Breaking changes from v1
- Levels have `code` ('K1'..'C1') and `status` ('available' | 'coming_soon'). Coming-soon levels may have no units.
- Teen profiles use course `en-teen` (not `en-adult`). Spanish is removed.
- Ids are deterministic: `en-kids.k1.u2.l3.e4` (course.level.unit.lesson.exercise). Old `ek.*` / `ea.*` ids map via `LEGACY_LESSON_IDS` (state migration does this automatically).
- `normalizeText(input, lang='en')` and `matchAnswer(..., lang)` take a language.
- `isUnitUnlocked(units, idx, progress)` now lives in `engine/unlock.ts`; prefer `unlockedFlags(course, progress)`.
- `explanation?`, `translation?`, `imageId?` are on every exercise (base type).
- `flattenUnits` / `findLesson` moved to `content/query.ts` (still exported from `@/core`).
- `src/state` persisted state is v2. Storage key stays `wordtrail.state.v1`; the JSON has its own `version` and is migrated on load.
- The carried-over K1-K4, A1, A2 level files are demo content with status 'available'. Content agents replace them. T1-T4, B1, B2, C1 are stubs (coming_soon, no units).

## Content (`@/core`)
- Types: `Course`, `Level`, `Unit`, `Lesson`, `Exercise` (25 types in `EXERCISE_TYPES`), `ExerciseDraft`, `GlossaryEntry`, `PlacementBank`, `ContentPack`.
- Lookups (`content/query.ts`): `flattenUnits`, `flattenLessons`, `findLesson`, `findUnit`, `findLevel(course, idOrCode)`, `levelOfUnit`, `unitOfLesson`, `locateLesson`, `playableUnits`, `isPlayableUnit`, `prerequisiteUnit`, `lessonAfter`, `glossaryEntry`, `availableLevels`, `courseStats`.
- Registry (`content/packs`): `getCourse(id)`, `allCourses()`, `getLanguage`, `ttsLocaleFor(course)`, `coursesForTrack(track)`, `getPlacementBank`, `placementBankFor(course)`.
- Validation: `validatePack(pack)` in `content/validate.ts` (errors fail tests; unknown exercise type, emoji newer than Unicode 11 and unknown picture ids are warnings). `tests/content.test.ts` validates every registered course.

### Writing content (`content/packs/en/builders.ts`)
```ts
import { buildLevel, unit, lesson, ex, place, question, img, turn } from '../builders';
export const level = buildLevel('en-adult', { code: 'A1', cefr: 'A1', title: '...', description: '...', canDo: ['...'], status: 'available' }, [
  unit({ title: 'Greetings', kind: 'core', lessons: [lesson({ title: 'Hello', kind: 'vocab', exercises: [ex.mcq(...), ex.fillBlank(...)] })] }),
]);
export const glossary = [/* GlossaryEntry */];
```
Ids are assigned by the builders from position. Do not hand-write ids. `ex.*` has a helper for each of the 25 types; `levelStub` / `comingSoonUnit` make placeholders. Each level file exports `level` and `glossary`; wire new files in `packs/en/index.ts`.
Emoji in pictures must be Unicode 11 or older (for example use a cup or bottle emoji, not the Emoji 12 juice box).

## Language data (`@/core`, `lang/`)
`getLang(code)` returns `LangData` (contractions, number words, stopwords, linkers, irregular verbs, misspellings, minimal pairs, phonics hints, `phoneticKey`). Unknown codes fall back to generic rules. Register another language with `registerLang(data)`; `lang/fr.ts` is the small example used by `tests/french.test.ts`.

## Grading (`engine/grade.ts`)
```ts
const ctx = gradeContext(course, profile.track);          // or useGradeContext()
const r = gradeAnswer(exercise, answer.index(2), ctx);     // GradeResult { correct, score?, feedback, correctAnswer?, near?, detail?, pending? }
```
Answer shapes:
| Answer | Used for |
|---|---|
| `answer.index(i)` | multiple choice, listen_pick, picture_pick, true/false and similar |
| `answer.text(s)` | typing, fill-in, dictation |
| `answer.tiles(tokens)` | word order / sentence build |
| `answer.trace(coverage)` | letter tracing (pass at `TRACE_PASS_COVERAGE`) |
| `answer.picks(picks[])` | comprehension (one pick per question), multi-select |
| `answer.pairs(matches[])` | synonym_match, antonym_match (`matches[i]` = right-hand index for left item i) |
| `answer.speech(alternatives, selfAssessed?)` | speak_word, speak_sentence (ASR alternatives, or self-assessed when no mic) |
| `answer.writing(text)` | guided_writing, essay (returns `pending: true`) |
| `answer.ack()` | grammar_note, phonics intro |
`scoreOf(result)` gives 0..1 partial credit. `isAutoGradable(ex)` is false for grammar_note, speak_*, guided_writing, essay. `gradeConversationChoice(ex, turnIndex, pick)` grades one choice in a conversation scenario. `gradeAnswerAsync` runs the writing grader.

## Session (`engine/session.ts`)
Pure reducer: `sessionReducer(state, action)`, `initialSession`, `startSession(lesson, opts)`, `currentExercise`, `sessionProgress`, `summarize`, `starsFor`.
- Start: `{ type:'start', lesson, mode:'lesson'|'quiz', exclude:[...types], ctx }`. Pass `exclude: ['speak_word','speak_sentence']` when the mic is off or the profile has speech disabled.
- Phases: `question` -> (`pending` for writing) -> `feedback` -> `next`. In `quiz` mode there is no `feedback` phase (answers are held and the summary has `entries` for review at the end).
- Writing: `answer` moves to `pending`; run `await gradeAnswerAsync(ex, ans, ctx)` then dispatch `{ type:'answerGraded', result }`.
- Accuracy = sum of scores / total (partial credit). Unknown exercise types are skipped and counted in `summary.skipped`.
- On finish call `recordLesson(lessonId, summary, words, minutes?)` (see State). Minutes default to about half the exercise count if omitted.

## Placement and test-out (`@/core`)
```ts
let s = placement.createPlacement(bank, seed, { track });
while (!placement.isDone(s)) { const item = placement.nextItem(s)!; s = placement.submit(s, gradeAnswer(item.exercise, a, ctx)); }
const { levelCode, score, perStage } = placement.result(s);   // then usePlacement().recordPlacement(levelCode, score)
```
State is serialisable. Kids use a one-way ladder (max 16 items); others are adaptive (max 30). `placement.placementProgress(s)` for the progress bar. Banks come from `placementBankFor(course)` and may be empty until content lands (`bank` undefined or no stages: skip the quiz and start at the first level).
Test-out: `buildTestOut({ kind:'unit'|'level', id }, course, seed)` -> plan; `testOutQuiz(plan)` is a quiz-mode lesson; `scoreTestOut(plan, summary)` -> `{ score, passed }` (pass 80% unit, 75% level); `testOutAvailability(record, now)` enforces the 10 minute retry cooldown. For a level test dispatch `recordTestOut` with `coversUnitIds` so every unit counts as complete.

## Unlocking (`engine/unlock.ts`)
- `unlockedFlags(course, progress)` aligned with `flattenUnits(course)`. A unit opens when the previous playable unit is completed (80% accuracy, or tested out). Placement opens all levels below the placed level plus the first unit of the placed level.
- `lessonAccess(course, lessonId, progress, profile)` -> `'open' | 'soft_locked' | 'blocked'`; `lessonAccessInfo` also returns the `buildsOn` unit for the soft-lock sheet. Teen/adult profiles get soft locks (can try anyway); kids with parental controls get hard blocks.
- `continueLesson(course, progress)`, `unitState`, `unitCompletion`, `unitAccuracy`, `isUnitCompleted`, `isTestedOut`, `isLevelCompleted`, `placementLevelIndex`.

## Speech (`speech/*`)
- `scorePronunciation(target, alternatives, { track, lang })` -> `{ score, matched, words[], verdict, ... }`. Pass marks `PRONUNCIATION_THRESHOLDS` (kids .6, teen .7, adult .75). Token alignment plus Metaphone-style keys, so "sounds alike" counts; listed minimal pairs (ship/sheep) do not.
- `pronunciationHint(words, { lang, track })` (takes the scored words), `phonicsHintFor`, `minimalPairHint`, `isMinimalPair` for the "try this" hint.
- Record attempts with `usePronunciation().record(itemKey, score, selfAssessed)`. Self-assessed attempts do not count toward stats.

## Writing (`writing/*`)
- `taskFromExercise(ex, lang)` builds a `WritingTask`. `gradeWritingSync(task, text)` (or `getGrader().grade`) returns `WritingReport { score 0..100, band, criteria[], issues[], stats, graderId }`.
- Criteria: task, organisation, grammar, vocabulary, cohesion (weights in `DEFAULT_WEIGHTS`, overridable per task via `rubric`). 28 offline rules (`ALL_RULE_IDS`); each issue has an offset range, rule id and a plain message for highlighting.
- An AI grader can `registerGrader(g, true)` with the same report shape; screens must handle a rejected promise (keep the text, show `writing.gradingFailed`).
- Drafts: `useWritingDraft(exerciseId).saveDraft(text)` on a 2 s autosave; `submit(score)` after grading.

## Pictures (`media/*`)
`getPicture(id)`, `hasPicture`, `pictureLabel(id)`, `PICTURE_IDS`. An entry is `{ kind:'emoji'|'svg', ..., label, tint }` (`tint` is a named colour: sun, sky, grass, berry, rose, violet, teal, amber, neutral; map it to the theme). SVG illustrations win over emoji for the same id. Use `imageId` on exercises. `isEmojiSupported(char)` checks the Unicode 11 limit. Kids-only art goes in `media/pictures.kids.ts`.

## State (`@/state`)
`AppStoreProvider` hydrates from storage through `migrateState` (v1 -> v2 is lossless). Hooks (all safe with no active profile):
- `useProfiles()` (`addProfile(input)` fills default prefs), `useActiveProfile()`, `useCourse()`, `useCoursePath()`, `useContinue()`, `useLessonAccess()`, `useGradeContext()`.
- `useProgress()` -> `{ progress, streakNow, recordLesson(lessonId, summary, words, minutes?), awardSticker, resetProgress }`.
- `usePrefs()`, `useParental()`, `usePlacement()`, `useTestOuts()`, `useWritingDraft(id)`, `usePronunciation()`, `useActivity()`, `useSrs()`.
- Selectors (`state/selectors.ts`, pure): `streak`, `todayStats`, `todayMinutes`, `todayXp`, `last7Days`, `weekTotals`, `dailyGoal`, `dailyLimit`, `skillMastery`, `dueReviewCount`, `wordsKnownCount`, `continueInfo`, `levelProgress`, `cardGlossary`.
- Reducer actions: `recordLesson`, `recordPlacement`, `recordTestOut`, `saveWritingDraft` (not synced), `submitWriting`, `recordPronunciation`, `updatePrefs`, `updateParental`, `resetProgress`, plus the v1 actions. Outbox ops added: `progress.placement`, `progress.testout`, `progress.reset`, `writing.submit`, `profile.prefs`.
- Stickers: `STICKERS` still has the 11 original entries; `awardNextSticker(progress)` picks the next one.
- `parentGate` (`engine/parentGate.ts`) is unchanged.

## UI copy (`@/i18n/ui.en`)
`t(key, params?)` with keys grouped as `common.*`, `onboarding.*`, `kids.*`, `learn.*`, `testout.*`, `placement.*`, `writing.*`, `speaking.*`, `settings.*`, `parent.*`, `errors.*`. Add keys there instead of hard-coding strings. Placeholders look like `{n}`; unknown keys return the key.

## Testing
`npm run test:core` compiles `tsconfig.core.json` and runs `node --test`. Test helpers: `tests/helpers.ts` (`correctAnswer(ex)`, `wrongAnswer(ex)` for every type), `tests/fixtures/*`. `src/state/AppStore.tsx` and `hooks.ts` need RN/React and are checked by the app's own tsc, not by test:core.

## Tester mode
Device-wide `AppState.testerMode` (persisted, default false, not per profile); action `{ type: 'setTesterMode', enabled }`; hook `useTesterMode()` -> `{ testerMode, setTesterMode, unlockOptions }`.
Core helpers take `opts: { testerMode?: boolean }` as a last argument (`unlockedFlags`, `isUnitUnlockedInCourse`, `lessonAccess`, `lessonAccessInfo`, `testOutAvailability`): every playable unit and lesson is open on every track (parental limits and test-out cooldowns ignored); coming_soon content stays closed. Tester panel is `/tester`.
