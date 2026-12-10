# WordTrail v1.0 upgrade plan (planner: Opus · builders: Sonnet)

Base: Expo SDK 52, RN 0.76.9, expo-router 4, strict TS, node:test pure-logic tests (`npm run test:core`).
Local environment has NO network and NO react-native/expo type packages: only pure-logic code can be compiled/tested locally. CI (GitHub Actions) does `npm install`, `npx expo install --fix`, tests, `npx expo export`, prebuild, gradle.

## 1. Gap analysis
KEEP: src/core/engine/{grade,session,normalize,progress,parentGate}.ts, src/core/srs, src/state/{reducer,sync,storage,AppStore}, src/ui/kids/traceMath.ts, src/ui/adult/logic/* helpers, CI workflow, fonts (Baloo 2, Inter; Space Grotesk for display numerals only).
REFACTOR: content/types.ts (track meta, status, objectives, skills, 14 new exercise types, glossary, phonics, placement); session.ts (partial scores, selfAssessed, quiz mode); progress.ts (placement, testOuts, activity history, writing & pronunciation records; unlock honours test-outs/placement); reducer.ts (STATE_VERSION 2 + migration, prefs, parental controls, real resetProgress); normalize.ts contractions → per-language rules in core/lang/en.ts; teen gets its own course `en-teen`; picture registry: custom SVG if exists else emoji glyph in a tinted tile.
REPLACE: src/ui/theme.tsx, src/ui/components/*, icon files → token design system (§6); all screens under app/ rebuilt per route map; merge kids/adult exercise UIs into one renderer set with `variant: 'kids'|'pro'`; remove Spanish pack from ALL_PACKS (French fixture in tests/fixtures proves data-only languages); placeholder icon/splash.
Defects to fix: fake 7-day chart (add `activity` per day); SRS cards lack meanings (use glossary); speaking placeholder; daily limit not enforced; teen label cosmetic.

## 2. Target architecture
```
app/
  _layout.tsx                 providers, ThemeProvider(track × colorScheme), Toast host
  index.tsx                   redirect: no profile → /onboarding; else /kids | /learn
  onboarding/ index.tsx (intro), who.tsx, profile.tsx, goal.tsx, start.tsx (begin / placement)
  placement/ [courseId].tsx, result.tsx
  lesson/ [lessonId].tsx, results.tsx, test/[scopeId].tsx   (shared player; variant from track)
  write/ [exerciseId].tsx, report.tsx                       (essay studio, teen+adult)
  kids/ _layout.tsx (Stack); (tabs)/ _layout, index (map), sounds (A–Z library), rewards
        parent/ gate.tsx, index.tsx (dashboard), controls.tsx, settings.tsx
  learn/ _layout.tsx (Tabs, teen+adult): index (Home), course.tsx, practice.tsx, review.tsx, profile.tsx, settings.tsx, unit/[unitId].tsx
src/
  core/ (pure TS, no RN)
    content/ types.ts, validate.ts, query.ts, packs/en/{kids,teen,adult,placement}/*.ts, packs/en/builders.ts, packs/index.ts
    lang/ en.ts (contractions, number words, stopwords, linking words, irregular verbs, tense markers, misspellings, minimal pairs), index.ts (registry)
    engine/ grade.ts, session.ts, normalize.ts, progress.ts, unlock.ts, parentGate.ts
    placement/ algorithm.ts, testout.ts
    speech/ score.ts, phonetic.ts, hints.ts
    writing/ analyze.ts, rules.ts, grader.ts
    media/ pictures.ts, pictures.common.ts, pictures.kids.ts
    srs/
  design/ tokens.ts (pure), theme.tsx, useThemeTokens.ts
  components/ (design system, one file each + index.ts)
  icons/ Icon.tsx (@expo/vector-icons MaterialCommunityIcons behind semantic name map)
  exercises/ index.tsx (ExerciseView), <Type>.tsx, types.ts, LessonPlayer.tsx, logic/*
  speech/ tts.ts, recognizer.ts (useSpeechRecognizer), SpeakPanel.tsx
  features/ kids/*, learn/*, placement/*, writing/*, parent/*, onboarding/*
  state/ AppStore.tsx, hooks.ts, reducer.ts, migrate.ts, selectors.ts (pure), sync.ts, storage.ts
  i18n/ ui.en.ts (UI copy keyed; course content stays in packs)
```
`app/*` route files are thin: each renders one `features/*` screen component.

### Data model (core/content/types.ts)
```ts
type Track = 'kids'|'teen'|'adult';
type Skill = 'phonics'|'vocabulary'|'grammar'|'listening'|'speaking'|'reading'|'writing';
type Status = 'available'|'coming_soon';
Course { id, title, track, sourceLang, targetLang, levels, glossary?: GlossaryEntry[], phonics?: PhonemeInfo[], placementBankId?: string }
Level  { id, code /* 'K1'|'T2'|'B1' */, cefr?, title, description, canDo: string[], status, units }
Unit   { id, title, description, objectives: string[], skills: Skill[], goalTags: GoalTag[], kind: 'core'|'goal'|'writing'|'review', imageId?, status, lessons }
Lesson { id, title, objectives: string[], skill: Skill, kind: 'learn'|'practice'|'speak'|'write'|'listen'|'read', estMinutes, words?: string[], exercises }
GlossaryEntry { word, pos, meaning, example, synonyms?, antonyms?, imageId?, ipa? }
PhonemeInfo { grapheme, ipa, ttsSound /* 'sss' */, letterName /* 'ess' */, anchor, anchorImage, mouthHint, acceptAlso: string[], audio?: string }
```
New exercise types (all have id, optional translation/explanation/imageId):
| type | fields | answer |
|---|---|---|
| phonics_sound | grapheme, mode:'learn'\|'pick', options?, answerIndex? (sound/hint/anchor from course.phonics) | ack / index |
| speak_word | target, display?, imageId?, ipa?, acceptAlso?, minScore? | speech {alternatives, selfAssessed?} |
| speak_sentence | same + audioFirst | speech |
| spell_word | word, imageId, letters (distractors) | tiles |
| synonym_match / antonym_match | pairs [string,string][] (3–5), distractors? | pairs {matches:number[]} |
| tense_transform | sentence, from, to, instruction, acceptedAnswers, options? | text / index |
| preposition_choice | sentenceWithBlank, options, answerIndex, imageId? | index |
| sentence_order | tokens (correct order), distractors? | tiles |
| error_spotting | tokens, errorIndex, correction, explanation | index |
| reading_comprehension | title, passage, questions[{prompt,options,answerIndex,explanation?}] | picks |
| listening_comprehension | script[{speaker?,text}], rate?, questions[], transcriptAfter | picks |
| dictation | audioText, acceptedAnswers, rate? | text |
| guided_writing | prompt, starters, targetWords?, minWords, maxWords, modelAnswer, checklist | writing {text} |
| essay | genre (paragraph\|narrative\|descriptive\|persuasive\|opinion\|expository\|email_informal\|email_formal\|formal_letter\|report), register, prompt, minWords, maxWords, paragraphs:[min,max], targetVocab?, expectedTense?, planTips, modelAnswer, checklist, rubric? | writing |

Tense = present_simple|present_continuous|past_simple|past_continuous|present_perfect|past_perfect|future_will|future_going_to|future_continuous.
GradeResult += score?: 0..1, detail?. AnsweredEntry += score, selfAssessed?. Accuracy = Σscore/total. Comprehension: per-question partial credit, correct ≥0.6. Writing: score = rubric/100, correct ≥0.6, async → session action {type:'answerGraded', result}. SessionState += mode 'lesson'|'quiz' (quiz: deferred feedback; summary to placement/test-out). startSession(lesson,{exclude?: ExerciseType[]}).

Placement/Progress v2:
```ts
PlacementItem { id, levelCode, skill, exercise }   // auto-gradable types only
PlacementBank { id, track, stages: { levelCode, items }[] }
Progress += { placement?: {courseId, levelCode, score, at}, testOuts: Record<scopeId,{score,passed,at}>, activity: Record<localDay,{xp,lessons,minutes}>, pronunciation: Record<itemKey,{best,attempts}>, writing: Record<exerciseId,{draft?,lastScore?,submittedAt?}> }
UserProfile += { prefs: { theme:'system'|'light'|'dark', textScale:1|1.15|1.3, speechRate, autoplay, haptics, sounds, speakingMode:'auto'|'self'|'off', onDeviceOnly }, parental?: { allowSkip, allowFreeBrowse, dailyLimitMinutes, speakingEnabled } }
```
unlock.ts: unit unlocked if first unit of start level, OR previous unit complete/tested-out, OR level index ≤ placement level index. lessonAccess(course, lessonId, progress, profile) → 'open'|'soft_locked'|'blocked' (soft_locked: opens with "builds on X" note — teen/adult, and kids when allowFreeBrowse; blocked: kids without permission). Tested-out units count complete with "Tested out" badge. Outbox ops add: progress.placement, progress.testout, writing.submit, profile.prefs, progress.reset.

## 3. English curriculum
Content = typed data tables + small pure builders in packs/en/builders.ts. Real, correct English only. Deterministic ids `en-kids.k1.u2.l3.e4`. Lesson sizes: kids 6–9 exercises, teen 8–12, adult 8–14. Every unit ≥3 lessons + auto-generated unit check (test-out).

### Kids (en-kids) — picture/audio led; text always paired with audio+image
K1 Letters & Sounds (phonics order): U1 s a t p i n · U2 m d g o c k · U3 e u r h b f · U4 l j v w x y z q. 2 letters per lesson (13 lessons). Mix: phonics_sound(learn: sound+mouth hint) → letter_trace (upper+lower) → picture_match anchor word → phonics_sound(pick) → speak_word (letter sound/anchor) → listen_tap.
Anchors (Unicode ≤11 emoji): a apple 🍎, b ball ⚽, c cat 🐱, d dog 🐶, e egg 🥚, f fish 🐟, g goat 🐐, h hat 🎩, i insect 🐛, j juice 🧃, k key 🔑, l lion 🦁, m moon 🌙, n nest (SVG), o octopus 🐙, p pig 🐷, q queen 👸, r rabbit 🐰, s sun (SVG), t tiger 🐯, u umbrella ☂️, v van 🚐, w web 🕸️, x fox (end sound) 🦊, y yarn 🧶, z zebra 🦓. Upper+lower strokes for all 26 letters (52 glyphs, 300×330 box; 6 uppercase exist).
K2 Blending CVC: U1 short a (cat hat map bag van jam fan cap) · U2 short e (bed hen net pen red ten jet leg) · U3 short i (pig pin bin lip six zip wig kid) · U4 short o (dog log pot box fox mop top hop) · U5 short u (bus bug cup sun nut mug hut rug) · U6 digraphs sh/ch/th/ck (ship fish chip chick thin bath duck sock). 18 lessons. Mix: sound_discrimination (blend c-a-t), picture_match, spell_word, speak_word, listen_tap.
K3 Sight words & first vocabulary: U1 I a the is it · U2 see look like my you · U3 can go we he she and · U4 colours, numbers 1–10 · U5 family & body · U6 food & toys. 18 lessons. Mix: multiple_choice, picture_match, speak_word, listen_tap.
K4 Simple sentences: U1 "This is a …" · U2 "I can …" (run jump swim sing) · U3 "I like …" · U4 "It is big/small/hot/red" · U5 "Where is it? in/on/under" (preposition_choice with pictures) · U6 questions ("Is it a…?" "Yes, it is."). 18 lessons. Mix: sentence_order, speak_sentence, listen_tap, preposition_choice, multiple_choice.
v1 MINIMUM kids: K1–K3 complete + K4 U1–U4 (≈61 lessons, ≈450 exercises); K4 U5–U6 may be coming_soon; picture registry ≈180 ids.

### Young adult (en-teen, 11–17) — every grammar unit opens with grammar_note
T1 Foundations (A2): U1 Nouns & articles (a/an/the, zero article) · U2 Plurals (regular, -es, -ies, irregular, uncountable) · U3 Pronouns (subject/object/possessive/reflexive) · U4 Present simple vs continuous · U5 Prepositions of place · U6 Adjectives & adverbs (formation, -ly, order) · U7 Synonyms 1 & antonyms 1 (prefixes un-/dis-) · U8 Sentence types, capitals, end punctuation · U9 Writing: the paragraph (topic sentence, support, closing).
T2 Builder (A2+/B1): U1 Past simple (regular, irregular, negatives, questions) · U2 Past continuous vs past simple · U3 Future: will/going to/present continuous for plans · U4 Prepositions of time (in/on/at, for/since, during) · U5 Prepositions of movement · U6 Comparatives & superlatives · U7 Conjunctions & linking words · U8 Synonyms 2 ("said" alternatives, describing words) & antonyms 2 (im-/in-/ir-) · U9 Punctuation: commas, apostrophes, speech marks · U10 Writing: narrative & descriptive paragraphs.
T3 Confident (B1+): U1 Present perfect · U2 Past perfect · U3 Modal verbs · U4 Passive voice · U5 Conditionals 0/1/2 · U6 Reported speech · U7 Relative clauses · U8 Word families, homophones, collocations · U9 Essay structure (intro, body, conclusion; thesis) · U10 Persuasive essay · U11 Narrative essay.
T4 Advanced (B2): argumentative/discursive essays, figurative language, advanced punctuation (; : —), register, academic vocabulary.
Mix: grammar → cloze, tense_transform, error_spotting, preposition_choice, sentence_order; vocab → synonym_match/antonym_match; reading/listening comprehension every 3rd lesson; writing units → guided_writing then essay.
v1 MINIMUM teen: T1, T2 complete + T3 U1, U2, U4, U5, U9, U10 (≈77 lessons, ≈800 exercises, ≥6 essays, ≥8 guided writing). T4 and other T3 units coming_soon.

### Adult (en-adult, goal-based, CEFR) — core units + goal units tagged everyday/work/travel/exam; Home orders the learner's goal first; all browsable
A1 core: be & introductions; present simple; there is/are & places; numbers, time & dates; can/can't; past of be. Goal: café & shop (everyday); airport & hotel (travel); workplace basics (work). Writing: short personal email.
A2 core: past simple; future plans; comparatives; countable/uncountable some/any; adverbs of frequency; prepositions of time & place. Goal: directions & transport (travel); appointments & phone (everyday); colleagues & meetings (work); describing a picture (exam). Writing: informal email; short message/notice.
B1 core: present perfect vs past simple; first & second conditionals; modals of obligation/advice; passive; relative clauses; reported speech. Goal: problem-solving & complaints (everyday); presentations & phone calls (work); booking issues (travel); exam reading strategies (exam). Writing: formal email; formal letter of complaint; opinion paragraph.
B2 core: narrative tenses; third & mixed conditionals; advanced passive; linking & cohesion; phrasal verbs. Goal: negotiation (work); exam essay (exam). Writing: opinion essay; report.
C1: hedging, inversion, nominalisation, academic register, discursive essay.
Skills strands per level: listening_comprehension + dictation, speak_sentence + conversation_scenario, reading_comprehension, guided_writing + essay.
v1 MINIMUM adult: A1, A2, B1 complete (≈11 units each); B2 core U1–U4 + opinion essay unit; C1 one sample unit (hedging), rest coming_soon. ≈130 lessons, ≈1,400 exercises, ≥15 writing tasks (emails, formal letter, opinion essays, report). Existing four adult units reused/expanded.

### Placement banks (packs/en/placement/*.ts)
kids 24 items (6 × K1–K4); teen 48 (12 × T1–T4); adult 60 (12 × A1–C1). No verbatim duplicates of lesson exercises.

## 4. Placement & skip / test-out
Placement (core/placement/algorithm.ts, pure, seeded RNG), staged adaptive: start adult A2, teen/kids stage 1. Each block draws 5 items from the stage (mix skills). ≥4/5 → stage passed, move up; ≤2 → move down and stop once a stage is visited twice; 3/5 → 3 more items, ≥2/3 = pass. Max 30 items (kids 16), ≤2 visits per stage. Placed level = first level above highest passed stage (capped at top available level). Output {levelCode, perStage, confidence:'high'|'medium'}. API: createPlacement(bank, seed), nextItem(state), submit(state, gradeResult), isDone(state), result(state). Kids placement parent-led, audio/picture only, stops at first failed stage.
Test-out (core/placement/testout.ts): buildTestOut(scope, course, seed, {excludeTypes}) samples auto-gradable exercises: unit check 10 items (≥1 per lesson), level test 20 (proportional). Pass ≥80% unit, ≥75% level; level pass marks all its units tested out. 10-minute cooldown after fail.
UI: onboarding "Where do you want to start?" → *Start from the beginning* / *Find my level (5–10 min)*. Placement player: progress bar, no per-item feedback, "I don't know" = wrong; result screen: level + can-do + "Start at B1 / Start lower". Course browser: "Test out" chip on locked units; "Skip this level" on level header → BottomSheet → test player → results with unlocked units. Free browse: any lesson opens; if prerequisites unmet a sheet: "This lesson builds on 'Past simple'. You can start anyway or go back" (primary: Start anyway). Kids: test-out/skip only when parental.allowSkip (toggled behind parent gate); parents can run kids placement from parent area.

## 5. Pronunciation & writing
### Pronunciation core (core/speech/score.ts, pure)
```ts
scorePronunciation(target, alternatives, { lang, track, acceptAlso?, minScore? })
  → { score: 0..1, passed, best, words: { target, heard?, status: 'ok'|'close'|'missed'|'extra' }[], hint? }
```
Normalise with lang rules (case, punctuation, contractions, numerals → words). Align tokens (token Levenshtein). Per-word sim = max(1 − charLev/len, phoneticKey equal ? 0.9 : 0) (simplified Metaphone in phonetic.ts, English rules registered per language). ok ≥0.85, close ≥0.6, else missed. Score = 0.7·mean word sim + 0.3·whole-string char sim − 0.05 per extra word (floor 0). Max over alternatives and acceptAlso. Thresholds kids 0.6, teen 0.7, adult 0.75. Single words/letters: exact or acceptAlso or phonetic-key match; letters' acceptAlso = letter name + sound spelling + anchor (e.g. ["m","em","mmm","moon"]).
hints.ts: first missed/close word → phonics table by initial grapheme/digraph ("Start with /m/: press your lips together, mmm"); adults: minimal pairs from lang/en.ts (th/t/f, v/w, r/l, short i/ee) e.g. "We heard 'tree' for 'three': put your tongue between your teeth for 'th'."
RN layer src/speech/recognizer.ts: useSpeechRecognizer(locale) → { availability: 'checking'|'ready'|'unavailable'|'denied'|'no-native', listening, start(), stop(), result:{alternatives,isFinal}, error }. Lazy-require `expo-speech-recognition` in try/catch (absent → no-native). Start options { lang, interimResults:true, maxAlternatives:5, continuous:false, requiresOnDeviceRecognition: prefs.onDeviceOnly && installed, androidIntentOptions:{ EXTRA_LANGUAGE_MODEL: single word ? 'web_search':'free_form', EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS:1200 }, contextualStrings:[target] }. Speech.stop() before start. Settings: offer offline English model download (androidTriggerOfflineModelDownload). Note in Settings: when on-device-only is off, Android may use Google's service (free, no key).
SpeakPanel: model audio (TTS) + slow (0.6); mic button (kids 72dp, else 56dp) with pulse while listening; per-word coloured transcript with ok/close/missed icon+colour; score ring + hint. Retry up to 3; after 2nd fail auto-play slow and syllable display ("ba·na·na"); after 3rd offer Skip and "I said it". Fallback when unavailable/denied/speakingMode 'self': listen → say it → "I said it"/"Try again"; selfAssessed:true counts correct, excluded from pronunciation stats; kids always positive voice.
### Writing checker (core/writing/grader.ts)
```ts
interface WritingTask { exerciseId; genre; register?; prompt; minWords; maxWords; paragraphs?: [number,number]; targetVocab?; expectedTense?; rubric?: Partial<RubricWeights>; lang }
interface WritingReport { score /*0-100*/; band: 'Needs work'|'Developing'|'Good'|'Excellent'; criteria: { id, label, score, max, comments: string[] }[]; issues: { rule, message, severity: 'error'|'warn'|'tip', span?: [number,number], suggestion? }[]; stats: TextStats; graderId }
interface WritingGrader { id; grade(task, text): Promise<WritingReport> }
class RuleBasedGrader implements WritingGrader; registerGrader(g); getGrader(pref?)  // future AiGrader same report shape
```
Criteria (weights): Task & length 20 (in [min,max] full; linear to 0 at 50% under / 150% over; ≥2 prompt keywords). Organisation 20 (paragraph range; opening & closing; emails/letters: greeting "Dear…/Hi…", closing "Yours sincerely/faithfully, Best/Kind regards", "Dear Sir or Madam"↔"Yours faithfully"). Grammar & mechanics 25 (lowercase sentence start, lowercase " i ", missing end punctuation, space before / none after punctuation, "!!"/"??", double spaces, sentence >35 words (run-on) or <3 (fragment), a/an with exceptions (hour, university), ≥150-entry common misspellings, tense consistency heuristics vs expectedTense or dominant tense ≥70% — warnings only). Vocabulary 20 (type-token ratio scaled, repeated content word > max(3, words/40), weak words very/good/nice/thing/got/a lot/big → glossary synonyms, target vocab usage, formal register flags contractions/slang). Cohesion 15 (linking-word groups sequence/contrast/addition/cause/conclusion; target ≥3 groups essays, ≥2 paragraphs). Bands <40 Needs work, 40–59 Developing, 60–79 Good, ≥80 Excellent. All word lists in lang/en.ts.
Writing studio (app/write/[exerciseId]): tabs Plan (tips, outline from starters) · Write (multiline editor, live word count chip, paragraph count, autosave draft every 2s to progress.writing) · Check. Report: score ring + band, criteria bars, issues list (tap highlights span in preview), self checklist, model answer (collapsed), Revise / Submit (Submit dispatches answerGraded).

## 6. Design system (src/design/tokens.ts, pure, contrast-tested)
Primitives: violet 50 #F5F3FF 100 #EDE9FE 200 #DDD6FE 300 #C4B5FD 400 #A78BFA 500 #8B5CF6 600 #7C3AED 700 #6D28D9 800 #5B21B6 900 #4C1D95; teal 50 #F0FDFA 100 #CCFBF1 300 #5EEAD4 400 #2DD4BF 600 #0D9488 700 #0F766E 900 #134E4A; neutral 0 #FFFFFF 25 #FBFAFE 50 #F6F5FA 100 #EEEDF5 200 #E2E0EC 300 #CBC8DA 400 #A19DB5 500 #757189 600 #57536A 700 #3D3A4F 800 #26243A 900 #17152A 950 #0E0D1A; kids sun #F97316 (pressed #C2410C), sky #38BDF8, grass #22C55E, berry #A855F7, cream #FFF7ED; status success #15803D/#4ADE80, warning #B45309/#FBBF24, danger #DC2626/#F87171, info #2563EB/#60A5FA; streak/star amber #F59E0B.
Semantic (light/dark): bg n50/n950; surface n0/n900; surfaceAlt n100/#201E33; border n200/#2E2B45; borderStrong n300/n700; text n900/#F3F2F8; textMuted n600/#A9A6BD; textSubtle n500/n400; overlay rgba(14,13,26,.48)/rgba(0,0,0,.6); focus violet500.
Track accents: adult primary violet700 (dark violet400), onPrimary #FFF (dark #1A1033), container violet100 (dark #2A1F4D), secondary teal600. Teen primary teal700 (dark teal400), onPrimary #FFF (dark #042F2E), container teal50 (dark #0F2E2C), secondary violet600. Kids primary sun (dark mode mutes bg to #1E1A2E but keeps bright accents), secondary berry.
Type: pro Inter — display 32/40 Bold, h1 26/32 Bold, h2 22/28 SemiBold, h3 18/24 SemiBold, title 16/22 SemiBold, body 16/24, bodySm 14/20, label 14/20 Medium, caption 12/16, overline 11/16 SemiBold +0.8 uppercase; stats numerals Space Grotesk. Kids Baloo 2 — display 40/48, h1 32/40, h2 26/32, body 20/28, label 18/24, caption 16/20.
Spacing 4-pt: 0 2 4 8 12 16 20 24 32 40 48 64; gutter 20, 16 between cards. Radius pro xs4 sm8 md12 lg16 xl24 pill999; kids sm12 md20 lg28 xl36.
Elevation e1 (y1 blur3 .06, elev 1), e2 (y2 blur8 .08, elev 3), e3 (y6 blur16 .12, elev 8), e4 (y8 blur24 .16, elev 12); dark uses surface steps.
Motion: fast 120, base 200, slow 320, celebrate 600ms; easing standard (0.2,0,0,1), emphasized (0.3,0,0,1), exit (0.3,0,1,1); press scale 0.97 spring (damping 18, stiffness 220); sheets 320ms; toasts fade+8px; reduce-motion → fades.
A11y: targets ≥48dp (kids ≥64); contrast body ≥4.5:1, UI/large ≥3:1 (tested); allowFontScaling on, maxFontSizeMultiplier 1.6 on chips/tabs; never truncate primary text; accessibilityRole/Label/State everywhere; announceForAccessibility for feedback; correctness never colour-only; text-scale pref multiplies tokens.
Icons: @expo/vector-icons MaterialCommunityIcons behind <Icon name> with semantic name map.
Components (src/components, themed, variants): AppBar (large/small, back, actions, collapse on scroll), Screen (safe area + scroll + gutter), Card (outlined/elevated/filled, pressable), ListItem, Button (primary/secondary/tonal/ghost/danger; sm/md/lg; loading; icon; kids 3D), IconButton, Chip (filter/assist/status), Badge, Avatar (initials/picture/emoji), ProgressBar, ProgressRing, Tabs (top), SegmentedControl, BottomSheet (Modal + Reanimated, drag to close), Dialog, Toast (provider + useToast), EmptyState, Skeleton, Banner (info/warning), TextField, TextArea (counter), SwitchRow, SectionHeader, StatTile, StreakFlame, LevelHeader, LessonRow, Picture (SVG or emoji tile), AudioButton, MicButton, FeedbackSheet (correct/incorrect/near with answer+explanation).
Screens: Onboarding (3-slide intro, who, name+avatar, goal+daily minutes (pro), start: beginning/placement). Kids: map home (winding path per level, level banner, current-node pulse, mascot), Sounds library (A–Z grid tap → sound+word), Rewards (stickers, stars), lesson player (full-bleed, big picture, speaker top-centre, 64dp answer grid, no text-only prompts), complete (stars, sticker, confetti), parent area (gate, dashboard: time today/week, letters mastered, last lessons; controls: allow skip, free browse, speaking, daily limit; placement; settings). Learn (teen+adult, accent differs): Home (greeting AppBar, Continue hero card with ring, today's goal ring, streak, review-due card, skills strip 6 skills with mastery %, goal recommendations (adult) / "This week's grammar" (teen)); Course browser (level SegmentedControl, level header with can-do + "Skip level", unit cards with progress + test-out chip, coming_soon greyed with badge); Unit detail (objectives, lessons with skill icons + minutes); Practice hub (Review SRS with glossary meanings, Speak, Listen, Write task list with last score); Profile (stats, 7-day activity chart, level, certificates); Settings (theme, text size, audio speed, autoplay, haptics, speaking mode + offline model, reset, switch learner, about); Lesson player (top progress + close, exercise, sticky bottom Check, FeedbackSheet); Results (accuracy ring, XP, mistakes to review, next lesson).
Brand: assets/brand/mark.svg — white "W" formed from a trail of three ascending footstep dots on violet700 #6D28D9 rounded square; adaptive foreground 1024² (mark in central 66%), bg #6D28D9, monochrome layer; splash 200dp mark on #F6F5FA (dark #0E0D1A). Render PNGs with python3 (cairosvg/PIL) in WP8.

## 7. Work packages
Every WP: touch only owned paths; run `npm run test:core` before handoff (tsc --noEmit for RN files is only possible in CI); no placeholder content ("lorem", "TODO", "sample").
tsconfig.core.json include: src/core, src/design/tokens.ts, src/state/{reducer,sync,migrate,selectors}.ts, tests (+ src/exercises/logic, src/features/learn/logic when added).
Phase A (parallel, lands first):
- WP1a Core foundation — owns src/core/** (except bodies of packs/en/{kids,teen,adult,placement}/*), src/state/**, src/i18n/**, tests/{engine,content,progress,state,placement,speech,writing,migrate}.test.ts, tsconfig.core.json, CONTRACTS.md. Types/validator/grading for all new types; session v2; unlock.ts + lessonAccess; Progress v2; migrate.ts (v1→v2 lossless); reducer actions recordLesson (+activity), recordPlacement, recordTestOut, saveWritingDraft, recordPronunciation, updatePrefs, updateParental, resetProgress + hooks; placement/*, speech/*, writing/*, lang/en.ts; picture registry + pictures.common.ts; pack skeleton packs/en/index.ts importing one file per level (kids/k1..k4, teen/t1..t4, adult/a1,a2,b1,b2,c1, placement/{kids,teen,adult}) as valid typed stubs (status coming_soon) so content WPs only edit bodies; packs/en/builders.ts; remove Spanish from ALL_PACKS; French fixture test. Tests: per-type grading; placement convergence (simulated B1 learner placed B1 for ≥90% of 200 seeds); test-out coverage; speech scoring table ≥25 cases; writing fixtures (good ≥75, poor ≤40, every rule fires); v1 snapshot migration; unlock with placement/test-out. CONTRACTS.md rewritten.
- WP1b Design system — owns src/design/**, src/components/**, src/icons/**, app/_layout.tsx, tests/tokens.test.ts, app/dev/gallery.tsx (__DEV__ only), src/exercises/types.ts (type-only ExerciseView props stub). Every component, light+dark, a11y; contrast test for all text-on-surface pairs × 3 tracks × 2 schemes; no raw hex outside tokens.ts. Do NOT delete old src/ui yet.
Phase B (parallel after A):
- WP2 Exercise renderers & players — owns src/exercises/**, src/speech/**, app/lesson/**, app/write/**, src/features/writing/**. Renderers for all types (kids+pro), LessonPlayer (lesson/quiz), results, SpeakPanel, useSpeechRecognizer, writing studio + report. Interface ExerciseView({exercise, variant, locale, locked, onAnswer, result}); LessonPlayer({lesson | quizItems, mode, onFinish(summary)}). Pure helpers in src/exercises/logic/* tested.
- WP3 Kids track — owns packs/en/kids/*, packs/en/placement/kids.ts, src/core/media/pictures.kids.ts, src/ui/illustrations/**, src/features/kids/**, app/kids/** except parent/. K1–K4 minimum, 52 letter strokes, phonics table, 40 stickers. tests/kids.content.test.ts.
- WP4 Teen content — owns packs/en/teen/*, packs/en/placement/teen.ts, tests/teen.content.test.ts (model essays score ≥75 with RuleBasedGrader, etc.).
- WP5 Adult content — owns packs/en/adult/*, packs/en/placement/adult.ts, tests/adult.content.test.ts.
- WP6 Learn shell — owns app/learn/**, src/features/learn/** (move src/ui/adult/logic → src/features/learn/logic). Deletes app/adult/**.
- WP7 Onboarding, placement, parent — owns app/onboarding/**, app/placement/**, app/kids/parent/**, app/index.tsx, src/features/{onboarding,placement,parent}/**, .maestro/**. Daily limit guard for kids.
Phase C: WP8 Integration & release — deletes legacy src/ui/** (after moving illustrations/traceMath if still used), app/adult, app/welcome.tsx; owns app.json, package.json, assets/**, workflow, README.md; brand assets; tsc clean in CI; validatePack 0 errors; make tests blocking; expo export smoke; tests/volume.test.ts asserts content minimums; version 1.0.0, versionCode 2.

## 8. CI & build notes
Deps: expo-speech-recognition "^1.0.0" (1.x = SDK 52 line; NOT 2.x+), @expo/vector-icons "^14.0.4", expo-system-ui "~4.0.0"; `npx expo install --fix` in CI aligns Expo packages. No new JS UI libs (BottomSheet/Toast in-house with Reanimated 3.16). Existing deps added during earlier CI fixes: expo-asset, query-string — keep.
app.json: userInterfaceStyle "automatic", version 1.0.0; android { package com.wordtrail.app, versionCode 2, permissions ["RECORD_AUDIO"], adaptiveIcon { foregroundImage ./assets/adaptive-icon.png, monochromeImage ./assets/adaptive-icon-mono.png, backgroundColor #6D28D9 } }; plugins: "expo-router", ["expo-speech-recognition", { microphonePermission: "WordTrail uses the microphone to check your pronunciation. Audio stays on your phone.", androidSpeechServicePackages: ["com.google.android.googlequicksearchbox","com.google.android.as"] }], ["expo-splash-screen", { image ./assets/splash-icon.png, imageWidth 200, backgroundColor #F6F5FA, dark { backgroundColor #0E0D1A } }].
Risks: speech unavailable (Expo Go/no Google services) → mandatory self-assess path; letters recognised poorly → acceptAlso + web_search model + lenient kids thresholds; TTS phonemes approximate → optional audio field; emoji coverage → Unicode ≤11; content volume → builders + per-level files + content tests + volume test; merge conflicts → strict ownership (packs/en/index.ts, CONTRACTS.md, tsconfig.core.json owned by WP1a, later edits via WP8); v1→v2 migration tested; release signed with debug keystore (fine for sideload); bundle size: TS modules (<3 MB expected).
