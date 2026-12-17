# WordTrail design system (WP1b)

Everything is themed from `useTheme()`. No raw hex outside `src/design/tokens.ts`. No emoji in UI chrome (emoji only inside `Picture`/`Avatar` content).

```ts
import { useTheme } from '@/design/theme';          // ThemeProvider, useTheme
import { buildTheme, contrastRatio } from '@/design/tokens'; // pure, node-testable
import { useThemeTokens, useThemedStyles } from '@/design/useThemeTokens';
import { Button, Screen, Text, ... } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
```

## Theme
`useTheme()` returns: `track`, `scheme`, `variant` ('kids' | 'pro'), `isKids`, `isDark`, `textScale`, `colors`, `type`, `fonts`, `spacing`, `layout` (gutter 20, cardGap 16), `radius`, `elevation` (e0..e4, spread into a style), `motion`, `a11y`, `minTarget` (48 pro, 64 kids).

- `colors` roles: bg, surface, surfaceAlt, surfaceRaised, border, borderStrong (3:1 UI edge), text, textMuted, textSubtle, overlay, focus; primary/onPrimary/primaryPressed/primaryContainer/onPrimaryContainer/**primaryText** (use this when the accent is text or an icon on bg/surface); secondary*; success/warning/danger/info each with `on*`, `*Container`, `on*Container`; streak, star, disabledBg, disabledText, skeleton, white, black.
- Pair rule: text on a fill uses the matching `on*` role; text on `*Container` uses `on*Container`. All pairs are contrast-tested.
- Type roles: display, h1, h2, h3, title, body, bodySm, label, caption, overline, statLg, stat, statSm (numerals, Space Grotesk in pro). Already multiplied by the profile text scale (1, 1.15, 1.3).
- `ThemeProvider` props: `track`, `schemePref` ('system' | 'light' | 'dark'), `scheme` (hard override), `textScale`. app/_layout.tsx wires these from the active profile (`profile.track`, `profile.prefs.theme`, `profile.prefs.textScale`, all optional).
- Styles helper: `const styles = useThemedStyles((t) => ({ box: { padding: t.spacing.base, backgroundColor: t.colors.surface } }))`.
- Variant switch for exercises: `theme.variant` equals the `variant` prop of `ExerciseViewProps` (src/exercises/types.ts).

## Rules for screens
- Wrap every screen in `<Screen appBar={...}>`; it handles safe area, 20dp gutter, scrolling, keyboard avoidance and max width. `scroll={false}` for fixed layouts (lesson player). `footer` pins a sticky action (Check button). Pass a function to `appBar` to receive `scrollY` for a collapsing large title.
- Use `Text` for all copy: `<Text variant="h2" color="textMuted">`. `color` takes a ColorRoles key. Never import RN `Text` in features.
- Interactive elements must be >= `theme.minTarget` (components already enforce it). Icon-only controls require a `label`.
- Never convey correctness by colour alone (FeedbackSheet pairs icon + title + colour).
- Press feedback: use `PressableScale` for any custom pressable (0.97 spring, skipped under reduce-motion).
- Animations: use Reanimated and check `useReducedMotion()`; fade instead of move when true.

## Components
All exported from `@/components`.

| Component | Key props | Notes |
|---|---|---|
| `Text` | `variant`, `color`, `align` | Compact roles cap font scale at 1.6. |
| `PressableScale` | Pressable props, `scaleTo` | Base for custom tappables. |
| `Divider` | `inset` | Hairline. |
| `AppBar` | `title`, `subtitle`, `variant` 'small' \| 'large', `onBack`, `actions`, `scrollY`, `safeTop` | Large title collapses when `scrollY` given. Back button label via `backLabel`. |
| `Screen` | `scroll`, `appBar` (node or `(scrollY)=>node`), `footer`, `padded`, `gap`, `background`, `edges`, `keyboardAvoiding`, `refreshControl` | Root of every route. |
| `Card` | `variant` outlined \| elevated \| filled, `padding`, `tone`, `onPress` | Pressable when `onPress` is set. `padding="none"` for list cards. |
| `ListItem` | `title`, `subtitle`, `leadingIcon`/`leading`, `trailing`, `chevron`, `onPress`, `selected`, `divider` | Min height 56. |
| `Button` | `label`, `variant` primary \| secondary(outlined) \| tonal \| ghost \| danger, `size` sm \| md \| lg, `loading`, `disabled`, `icon`, `iconRight`, `fullWidth` | On kids track renders the chunky 3D variant automatically (64+ dp). Primary on kids uses dark ink text on orange (contrast). |
| `IconButton` | `icon`, `label` (required), `variant` standard \| filled \| tonal \| outlined, `size`, `selected` | 48dp (kids 64+). |
| `Chip` | `label`, `variant` filter \| assist \| status, `selected`, `tone`, `icon`, `onPress` | Status chips are read-only (e.g. "Tested out", "Coming soon"). |
| `Badge` | `count` \| `label` \| `dot`, `tone` | Inline; position it yourself. |
| `Avatar` | `name`, `emoji`, `imageUri`, `size`, `tint` | Initials fallback. |
| `ProgressBar` | `value` 0..1, `tone`, `height`, `label` | Animated, reduce-motion aware. |
| `ProgressRing` | `value`, `size`, `strokeWidth`, `tone`, `children` | SVG ring, children render in the centre. |
| `Tabs` | `items [{key,label,icon,badge}]`, `value`, `onChange`, `scrollable` | Underline tabs for in-screen views (Plan / Write / Check). |
| `SegmentedControl<T>` | `options [{value,label}]`, `value`, `onChange`, `label` | Sliding indicator. Level picker. |
| `BottomSheet` | `visible`, `onClose`, `title`, `footer`, `scroll`, `dismissable` | Modal. Drag handle/title down, backdrop tap or Android back to close. Parent owns `visible`. |
| `Dialog` | `visible`, `title`, `message`, `actions [{label,onPress,variant}]`, `onClose` | Last action is primary. Omit `onClose` to block dismissal. |
| `ToastProvider` / `useToast()` | `show(string \| {message,tone,actionLabel,onAction,duration})`, `hide()` | Provider is mounted in app/_layout.tsx. Calls are a no-op without a provider. |
| `EmptyState` | `icon`, `illustration`, `title`, `message`, `actionLabel`, `onAction` | |
| `Skeleton` | `width`, `height`, `circle`, `radius` | Static under reduce-motion. |
| `Banner` | `tone` info \| warning \| success \| danger, `title`, `message`, `actionLabel`, `onDismiss` | warning/danger use alert role. |
| `TextField` | `label`, `helper`, `error`, `leadingIcon`, `password`, plus TextInput props | Forwards ref. |
| `TextArea` | `label`, `minLines`, `maxLength`, `counter` `{text, warn}` | Default counter is chars when `maxLength` is set; pass `counter` for word counts. |
| `SwitchRow` | `label`, `description`, `value`, `onValueChange`, `icon` | Whole row is the switch target. |
| `SectionHeader` | `title`, `subtitle`, `actionLabel`, `onAction`, `overline` | |
| `StatTile` | `label`, `value`, `unit`, `icon`, `tone` | Numerals in the stat face. |
| `StreakFlame` | `days`, `lit`, `size` | Flickers when lit (not under reduce-motion). |
| `LevelHeader` | `code`, `title`, `description`, `canDo`, `progress`, `comingSoon`, `onSkip`, `skipLabel` | Course browser level banner. |
| `LessonRow` | `title`, `skillIcon`, `minutes`, `state` locked \| soft_locked \| available \| current \| done, `score`, `onPress` | `soft_locked` stays tappable (builds-on sheet is the caller's job). |
| `Picture` | `source` `{kind:'svg',svgId}` \| `{kind:'emoji',glyph,tint?}`, `size`, `label` | Core-agnostic. Register SVGs once at startup: `registerSvgRenderer((svgId, size) => <MySvg .../> )`. Unknown SVG ids show an image placeholder. Tints: violet, teal, sun, sky, grass, berry, rose, amber. Pass `label` to expose to screen readers (else decorative). |
| `AudioButton` | `text`, `lang`, `rate`, `slow`, `size`, `variant`, `autoPlay`, `onStart`, `onDone` | expo-speech; pulses while speaking; tap again to stop. WP2's `src/speech/tts.ts` can replace the engine later. |
| `MicButton` | `listening`, `unavailable`, `onPress`, `size` | Visual only. Pulse ring while listening (static ring under reduce-motion). 56dp pro, 72dp kids. |
| `FeedbackSheet` | `kind` correct \| incorrect \| near, `answer`, `explanation`, `title`, `onContinue`, `continueLabel`, `children` | Not a modal: render it at the bottom of the player (absolute or as a sibling after the body). Announces itself to screen readers. Kids copy is always encouraging. |

## Teen and adult polish (pro variant)
- `theme.hero` is the track's hero gradient (`stops`, `on`, `onMuted`, `glass`, `glassBorder`); `theme.skills` gives one colour family per skill (`fg` on `container`). Both are contrast-tested in `tests/tokens.test.ts`.
- `HeroSurface` draws the gradient with react-native-svg (no native module). Text on it uses `theme.hero.on` / `onMuted`; buttons use the `onHero` (solid white) or `glass` variants. `HeroPill` is a small glass stat pill.
- `IconBadge` is an icon on a tinted rounded tile; `tone` takes a status role or a skill key. `skillToneForIcon()` maps a lesson skill icon to its colour.
- Used on Home (continue hero), Course (`LevelHeader`), Unit, Practice (review), Profile (header) and the placement intro. Outlined cards, stat tiles, skill tiles and lesson rows carry a soft `e1` shadow; the tab bar shows the active tab on a pill.
- Every change is gated on `!theme.isKids`: the kids track keeps its own look.
- **Tinted tiles.** `toneColors(theme, tone)` (from `IconBadge`) gives a tone's container and ink. Practice tools, daily quest rows, the reward chest (orange, green once opened), Home's goal and streak cards, My words rows (by strength) and family league rows (by the learner's `learnerColors`, yours outlined in its accent) are filled with that container; the title stays `text`, the second line uses the tone's ink, and badges and pills on a tint sit on the plain surface (`IconBadge onTint`). Medals keep a white ring on tinted rows. Contrast pairs are tested in `tests/tokens.test.ts`.
- **Hero strips.** Speed round (one slim row: matched, combo, time bar, seconds), the streak calendar summary, My words and Fix mistakes put their header on `HeroSurface` in the track or language hero.
- **Speed round tiles.** Every word tile uses the primary family and every meaning tile the secondary family (solid when picked), so colour never pairs a word with its meaning. With enlarged text, meanings over 30 characters use the caption size so five rows still fit a 320dp phone.
- **Colourful lessons.** Answer options, tiles, error-spotting words, match cells and reply choices each take a soft tint (`optionTint(theme, index, kids)`: vocabulary, grammar, listening, speaking, phonics for pro; sky, berry, sun, teal candy for kids) with a darker bottom lip; never green or pink, so an untouched option never reads as right or wrong. Picked = solid primary plus a target icon; right = success container plus check; wrong = danger container plus cross. The pro lesson header is a `HeroSurface` strip (close, progress, count, title) and results open on a hero with the ring, stars and XP pills.
- **Tinted cards and rows.** `Card tint` fills a card with a tone's container (no shadow). Lesson rows and unit cards are filled by skill family (`skillToneForIcon`); stat tiles, Settings sections, Profile cards, Review, Spelling stages, placement, Writing studio and report, learner rows and language rows (`candyAt`) are tinted too; text on tints uses `text`/`textMuted` or the tone's ink. Segmented controls and level tabs use a primary-container track with a solid pill. Kids Quick match pictures all use the teal candy.

## Kids polish
- `theme.candy` holds six bright colour families (sun, berry, sky, grass, rose, teal), each with `fill`/`onFill`, `edge` (3D lip and outline), `container`/`onContainer`. `candyAt(i, scheme)` cycles them. All pairs are contrast-tested in `tests/tokens.test.ts`.
- The kids hero (`theme.hero` on the kids track) is a sunset gradient (orange, pink, purple); `kidsLevelHero(i)` gives each level its own banner gradient (K1 purple, K2 blue, K3 green, K4 orange). `HeroSurface` takes `stops` and `sparkles` for these.
- Map: "Next adventure" hero with a big Let's go button, gradient level banners with lesson counts, unit cards and trail in the unit's colour (sun is kept for the current lesson), white "open" nodes, coloured "done" nodes with a star pill, and sparkle/cloud doodles beside the path.
- Sounds: hero with how many sounds are learned; letter tiles cycle colours, learned ones are filled and carry a star badge.
- Rewards: hero with stars, streak and sticker counts; owned stickers sit on coloured tiles, locked ones are dashed mystery tiles.
- Tab bar: the active tab sits on a sunny pill. Lesson results show sun rays behind the score ring.
- Shared kids pieces live in `src/features/kids/parts.tsx` (`KidsStatPill`, `CandyBubble`, `CornerBadge`, `Doodle`).

## Icons
`<Icon name="flame" size={24} color="primaryText" />`. Names are semantic (see `ICONS` in `src/icons/Icon.tsx`); add new ones there only. `accessibilityLabel` makes an icon non-decorative.

## Dev gallery
`/dev/gallery` (development builds only) shows every component, with track / scheme / text-size switches. Use it to eyeball changes in kids, teen, adult, light and dark.

## Tests
`tests/tokens.test.ts` asserts WCAG contrast for every text/surface and fill/on-fill pair for 3 tracks x 2 schemes, text-scale math and spacing/radius invariants. Run with `npm run test:core` once `src/design/tokens.ts` is in `tsconfig.core.json` (until then: `npx tsc -p tsconfig.tokens.json && node --test dist-tokens/tests/tokens.test.js`, then delete `dist-tokens`).

## Learner picker polish

The two "Who is learning?" screens are shared by every track, so they use colours that no single track owns.

- **Learners (`/profiles`)**: a `familyHero` gradient header (indigo, violet, berry) with the title, a line under it, the learners' faces and a count. Each learner is a card whose header uses their own track's hero gradient (kids sunset, teen teal, adult violet) with a white-ringed avatar, track pill and a "Current" pill or chevron. The card body shows the current level, a level progress bar (`levelProgress`: lessons done of the level's total, tested-out units count in full), the streak and the lessons done. The current learner gets a 3px outline in their `learnerColors` accent. Manage mode adds Rename and Remove in the card body. "Add learner" is a dashed card with a gradient plus and the three tracks' pictures.
- **Onboarding "Who is learning?"**: each track is a card with its picture on the track's hero gradient, an age pill and the blurb. The picked card takes the track's tint, a 3px accent outline and a filled check.
- `learnerColors[track][scheme]` gives each track an accent and a soft tint. Tests check that every accent reads at 4.5:1 on every track's surface and background (the picker is drawn in the active learner's theme), and that the family hero and card headers keep white ink at 4.5:1.

## French path

- **Content** lives in `src/core/content/packs/fr/`: `foundations.ts` (alphabet, accents, sound cards), `phonics.ts` (French sound teams such as ou, on, an, in, eu, oi, ch, gn), `words.ts`, `phrases.ts` and `placement.ts`. Every track starts at the alphabet: kids K1 letters, K2 sounds, K3 first words, K4 little phrases; teens T1 sounds and letters, T2 first words, T3 first conversations; adults F1 sounds and letters, F2 first words, A1 everyday French, A2 announced. Placement lets anyone who already knows the basics skip ahead.
- **Colour.** `frenchHeroGradients` (blue, violet, raspberry) replace the track hero when the learner's course is French. `buildTheme({ lang })` sets `theme.lang` and `theme.colourful` (true for kids and for French). When `colourful`, unit cards use a candy number badge and a candy left stripe (`candyAt(index)`), and sound cards are candy tiles with the letter shown as "Aa". Tests keep white hero ink at 4.5:1.
- **Choosing.** Onboarding has a language step (`/onboarding/language`, step 2 of 5) with a "Where French starts" preview. Languages are now held per learner; see "Learners page v2" below.

## Learners page v2, track switching and languages per learner

- **One card per person.** A learner holds every language their track offers. Progress is keyed by lesson id with a course prefix, and level checks are kept per course in `progress.placements` (`placementFor(progress, courseId)`; the old single `placement` still reads), so English, French and Hindi each keep their own stars, level and level check on one profile. Adding a language never needs a new learner.
- **Languages.** `features/profiles/logic/languages.ts` (`learnerLanguages`, `splitLanguages`, `languageSwitchPatch`, `addLanguageNeedsGate`) feeds one `LanguageOptions` list used in three places: the `LanguagesSheet` bottom sheet ("{name}'s languages", Learning and Add a language), learner Settings and grown-up Settings. Each row shows the language picture on that language's hero gradient, the level and lessons done, and a "Now" pill or an "Add" badge. A child starting a new language passes the parent gate; moving between languages they already learn does not.
- **Where to find it.** The learn home hero starts with a language pill ("English +1 ⇄"), the kids map has the same pill under "Next adventure", and every learner card shows language chips (current first, outlined) with a dashed "+ Language" chip. Onboarding's "Who is learning?" shows a hint when learners exist, and "Add learner" says it is for someone new.
- **Tidy as it grows.** The current learner is a full card; everyone else is a compact row (avatar, track pill, language pictures, current language and level, a thin progress bar) under "Switch to". Past 5 learners a finder and track filters with counts appear. The list stops at `MAX_LEARNERS` (12). Manage mode, or the learner menu, gives Choose, Languages, Rename, Change track, Join with another learner and Remove.
- **Duplicates.** `findDuplicates` groups records with the same folded name (`nameKey`). A banner ("Ajaai is here 3 times", Join) and a dialog built from `mergeMessage` join them; the reducer's `mergeProfiles` action runs `mergeProgress` (best result per lesson, xp and activity add up, the later streak, placements, test-outs, stickers and words combined) and moves cards in review. The current learner is kept, else the oldest. Joining away a kids record takes the parent gate.
- **Track switching.** `TrackSwitch` moves a learner between Kids, Young learner and Adult (`trackSwitchPatch` keeps the language, sets the age band, and adds grown-up controls when moving into Kids). Moving out of Kids takes the parent gate, and the dialog says whether progress already exists on the new track. Lessons from other tracks are kept.

## Hindi path

- **Content** lives in `src/core/content/packs/hi/`: `phonics.ts` (the vowels, consonants with क्ष, त्र and ज्ञ, and the vowel signs on क), `foundations.ts` (vowels, consonants, vowel signs, joined letters and the breathy and curled-tongue sounds), `words.ts`, `phrases.ts` and `placement.ts`. Every track starts at the letters: kids K1 अक्षर, K2 signs, K3 first words, K4 short sentences; teens T1 to T3 with T4 announced; adults H1 script and sounds, H2 first words, A1 everyday Hindi, A2 announced. Placement banks per track let anyone who reads Devanagari skip ahead.
- **Answers.** `src/core/lang/hi.ts` folds danda, nukta, chandrabindu and Devanagari digits, and a phonetic key lets a typed answer match in Devanagari or in English letters ("namaste"). `letterFace` shows a single letter once (क, not "Kक").
- **Colour.** `hindiHeroGradients` (saffron, magenta, teal) replace the track hero for Hindi courses, and `theme.colourful` is true for any language other than English, so Hindi gets the candy unit badges and sound tiles. Tests keep white hero ink at 4.5:1. Onboarding previews अ आ क ख का कि की.


## Small phones and large text

Tested at 320 points wide (a small Android phone with display size turned up).

- **Text size caps.** Android's font size setting still makes text bigger, but each type role has its own ceiling (`fontScaleCap` in `src/design/tokens.ts`): big headings and numbers grow at most 10 to 15 percent, body text up to 30 percent, and kids text at most 15 percent because it already starts large. Plain React Native `Text` and `TextInput` (tab labels, library text) default to 1.3.
- **Headers show the whole name.** Teen and adult homes put the learner's name on its own line in the app bar and move the greeting to the small line under it. The kids map header shows the name on up to two lines next to the avatar, with compact star and streak pills.
- **Quick learner switch.** The avatar on every home screen carries a small swap badge. Tapping it (or the kids name) opens a "Switch learner" sheet listing everyone, with an "All learners" button to the full page. Each row is drawn in the learner's track colours, like the learners page: a ringed face, the full name, a track pill and a pill per language (the one in use is solid white). The current learner comes first, with a thick ring and a "Now" badge. A child moving to an older learner, or opening the full page, passes the grown-up check first (`quickSwitchNeedsGate`).
- **Bottom tabs.** Labels are short (Map, Sounds, Prizes, Parents for kids) and shrink to fit instead of being cut off (`TabLabel`).
- **Compact kids map.** One level at a time, picked from K1 to K4 chips that sit next to the language pill. The level header is one slim line with a progress bar. Units fold up: only the unit with the next lesson opens, and finished units shrink to a slim line; tapping any unit opens or closes it. Inside a unit the lessons are numbered stones in rows of four (three on very narrow screens) joined by a trail that snakes back and forth, so a seven-lesson unit takes two rows instead of a full screen. The next lesson is the big orange stone with a pulsing ring, and the "Next adventure" card has a round play button that opens it directly. Tester mode keeps "Jump to level", including "All levels".

## Spelling practice

For kids up to students and adults, in every language. Offline: words are spoken with the phone's own voice.

- **Where.** Kids get a slim "Spelling bee" card on the map under the next adventure. Teens and adults get a "Spelling practice" card on the Practice tab. Both open `/spelling`.
- **Words.** `src/core/spelling/` builds word lists per course from the words its lessons teach, in stages from short to long (English kids: three-letter words, four-letter words, longer words; English teens and adults: magic e, vowel teams, tricky words and more; other languages: two-letter, three-letter and longer words in their own script). An example sentence with the word blanked out is shown when the course has one.
- **Kinds of question.** Kids hear the word (with its picture where there is one) and build it from letter tiles that include a few look-alike letters (b and d, ள and ல). Older learners type the word, pick the right spelling from close misspellings, or fill in missing letters. Typed answers are compared with each language's own rules, so Tamil and Hindi vowel signs typed in two parts still count.
- **Spaced review.** Each word keeps a record. A word spelled right on the first try comes back after longer and longer gaps; a missed word comes back at the end of the session and again the next day. "Known" means spelled right several times in a row.
- **Stars and streaks.** A session gives one to three stars by first-try accuracy, adds XP and keeps the daily streak going like a lesson. The best run of first-try words is shown on the spelling page.

## Tamil path

- **Content** lives in `src/core/content/packs/ta/`: `phonics.ts` (the 12 vowels, 18 consonants, the ஃ sign and the vowel signs on க), `foundations.ts` (vowels, consonants, the pulli dot, vowel signs and the sounds English does not have, such as ழ, ள, ற and ண), `words.ts`, `phrases.ts` and `placement.ts`. Every track starts at the letters: kids K1 எழுத்துகள், K2 signs, K3 first words, K4 short sentences; teens T1 to T3 with T4 announced; adults H1 script and sounds, H2 first words, A1 everyday Tamil, A2 announced. Placement banks let anyone who reads Tamil skip ahead.
- **Answers.** `src/core/lang/ta.ts` folds two-part vowel signs and Tamil digits, and a phonetic key lets an answer typed in English letters ("vanakkam") match the Tamil.
- **Colour.** `tamilHeroGradients` (temple red, plum and deep green) replace the track hero for Tamil courses, with white ink kept at 4.5:1. Onboarding previews அ ஆ க ங கா கி கீ, and the language picker shows 🌺.

## German path

- **Content** lives in `src/core/content/packs/de/`: `phonics.ts` (the 26 letters with their German names, plus ä, ö, ü, ß, ei, ie, eu, au, sch, ch, sp, st and pf), `foundations.ts` (the alphabet, spelling out loud, umlauts and ß, letter teams, long and short vowels, final d and g, and capital nouns), `words.ts` (every noun taught with der, die or das), `phrases.ts` and `placement.ts`. Every track starts at the alphabet: kids K1 Die Buchstaben, K2 Die Laute, K3 Erste Wörter, K4 Kleine Sätze; teens T1 to T3 with T4 announced; adults G1 sounds and letters, G2 first words, A1 first conversations with Sie, A2 announced. Placement banks let anyone who knows some German skip ahead.
- **Answers.** `src/core/lang/de.ts` folds ä, ö, ü and ß to ae, oe, ue and ss, so a phone keyboard without them still works, and the phonetic key forgives spellings that sound the same (Hund and hunt). schon and schön stay different words.
- **Colour.** `germanHeroGradients` (deep slate or indigo, red and dark gold) replace the track hero for German courses, with white ink kept at 4.5:1. Onboarding previews A B C Ä Ö Ü ß, and the language picker shows 🥨.
- **Spelling.** German kids spell nouns with their capital letter; teens and adults also get an "Umlauts and ß" list.
- **Small phones.** In a spelling question on a short or narrow phone, the picture sits beside the sound buttons so every letter tile stays above the Check button.

## Japanese path

- **Content** lives in `src/core/content/packs/ja/`: `data.ts` (46 hiragana and 45 katakana, each with a picture word, the voiced and small sounds, 14 first kanji and the word sets), `foundations.ts` (kana rows, てんてん and まる, small っ and ゃ ゅ ょ, long sounds and ー, then katakana and kanji), `words.ts`, `phrases.ts` (kana sentences with spaces between words; kanji forms are accepted too), `phonics.ts` and `placement.ts`. Every track starts at the letters: kids K1 ひらがな, K2 カタカナ, K3 words, K4 little sentences, K5 first kanji; teens T1 hiragana, T2 katakana and kanji, T3 words, T4 conversations, T5 announced; adults H1 to H3 then A1 conversations, A2 announced. Kana distractors are look-alikes, never two letters that sound the same (お and を).
- **Answers.** `src/core/lang/ja.ts` reads typed romaji into kana, so あめ, ame and 雨 all match; spaces, Japanese punctuation, long vowels (ou, oo, ō) and the particles wa, o and e are forgiven. Japanese is marked `continuousScript`: there is no one-letter typo pass for kana and kanji (one kana changes the word), and speech is scored on the phonetic key of the whole phrase rather than space-split words.
- **Colour.** `japaneseHeroGradients` (deep indigo, crimson and plum) replace the track hero for Japanese courses, with white ink kept at 4.5:1. Onboarding previews あ い う ア イ ウ 日, and the language picker shows 🌸.
- **Spelling.** Kana split into whole sounds (しゃ and が stay one tile), wrong spellings come from look-alike and voiced pairs, and teens and adults also get a katakana list.

## Practice and play

Six Duolingo-style features, all offline. Logic lives in `src/core/play/` (pure, tested), screens and cards in `src/features/play/`, and every string in `src/features/play/copy.ts` with a `pro` (teen and adult) and a `kids` version. Everything uses the existing tokens, components and icons; kids pieces switch on `theme.isKids` and use candy colours.

- **Streak freezes and the streak calendar.** A missed day uses a held freeze (a "Shield" for kids). A learner holds at most 2, won from the daily chest, never bought. Teens and adults see "2 freezes" with a shield on the Home streak card; the card and the Profile streak tile open a month calendar sheet (Monday first, up to 12 months back): practised days show a flame on the warning container, frozen days a shield on the info container, today is ringed. Kids open the same sheet from the map header streak pill or the Prizes streak count, with candy sun and sky days. Results celebrate milestones (3, 7, 14, 30, 50, 100, 200, 365) with a success banner ("7-day streak!", kids "7 days in a row!").
- **Daily quests and the reward chest.** Three quests a day per learner, the same all day, counting activity in all their languages. Teens and adults get a "Daily quests" card on Home under the goal and streak cards; kids get "Today's quests" candy tiles on Prizes, and the Prizes tab shows a dot while the chest waits. The chest opens with confetti and a pop (a fade under reduce motion) and holds a freeze when fewer than 2 are held, otherwise 20 bonus XP; kids also get their next sticker. Kids quests never ask for XP, reviews or fixes, and a minutes quest never asks for more than the parent's daily limit.
- **Family league.** A weekly board, Monday to Sunday in local time, of every learner on this phone who takes part. Teens and adults see a "Family league" card on the Profile tab under Switch learner (top three, your rank, days left, See all); kids see a "Family cup" card on Prizes. Both open `/league`: a family gradient header (the learners page's `familyHero`) with the week's days left, "Last week: Mia won" and "Weeks won: 3", then one row per learner with their face, name on up to two lines, a track pill in `learnerColors`, XP and active days. First place gets a trophy and second and third a medal (only with some XP; ties share). Kids framing: anyone who played on 3 or more days also gets a medal, and XP is called points. With fewer than 2 learners taking part the card says "Add a family member to start a league" and opens the learners page (a child passes the grown-up check first). Each learner can leave the league: a switch in learner Settings (teens and adults) and in the parent area Settings (kids); undefined means taking part.
- **Quick match / Speed round.** Match words met in the current course to their meanings (teens and adults, 60 seconds, 5 rows, a combo count, a warning-tone timer bar and seconds in words for the last 10 seconds) or to pictures (kids, 90 seconds, 4 candy rows, misses hidden, tapping a word says it). Matched pairs refill from the deck. Results use `ResultsView` with a "New best!" banner; the best is kept per course. It opens at 8 met words; before that it says how many more words unlock it. Teens and adults start it from the Practice tools grid; kids from the map, where Spelling bee and Quick match share one row at half width each. `/match` sits inside the kids' daily limit guard.
- **My words (teens and adults).** The Practice tab's "Practice tools" grid (Spelling, Speed round, My words, Fix mistakes) leads to `/learn/words`, as do the Home words pill and the Profile words tile. It lists every word met in this course with search, an All / Weak / Known filter, a strength chip (new, learning, strong, known) and a play button. "Practise weak words" opens review with the 10 weakest cards (most lapses first), and grading updates the spaced-review schedule.
- **Fix mistakes (teens and adults).** Up to 10 recent wrong answers in this course (auto-gradable questions only, no speaking or writing) come back as a short lesson at `/lesson/mistakes`. Answers that come out right leave the list; results say "You fixed 5" and how many are still to fix.

### XP fairness
1. Replaying a lesson that already has 3 stars pays half its XP (`lessonXpAwarded`), and the results screen shows the XP actually paid.
2. The league counts at most 300 XP per learner per day (`LEAGUE_DAILY_CAP`), so steady practice beats one long session.
3. Daily ceilings: review 1 XP per card not graded "again", up to 20 a day; a speed round pays one XP per match, up to 20 a round and 60 a day; Fix mistakes pays the session's XP up to 60 a day; the chest pays 20 XP only when 2 freezes are already held, once a day.
4. Test-outs and placement stay at 0 XP.
5. Every XP grant also writes the day's `activity[day].xp`, so Home, quests, the league and the chart agree.

### Small phones
Tested at 360 and 320 dp wide with font scale 1.3: names wrap to two lines, quest and tool titles wrap instead of being cut, the calendar cells fill seven to a row (never below 28 dp), the quick match tiles keep two lines of text, and no new bottom tabs were added.

## Colour everywhere
Every screen, track and language is now clearly colourful, light and dark, without changing layout, shapes, fonts or icons.
- **Page wash.** `<Screen>` draws `<PageWash>` (an SVG gradient from `theme.wash`) behind every page. Each English track and each language has its own wash in `pageSpecs` (tokens.ts): adult violet → pink → peach, teen teal → sky → lilac, kids a pale sunset, French blue → violet → raspberry, Hindi saffron → magenta → peacock, Tamil temple red → plum → green, German slate → red → gold, Japanese indigo → crimson → plum. Light washes are pale tints; dark washes are deep colours, never near-black. `colors.bg` is the wash's first stop. `pageKeyFor(track, lang)` picks the wash; `buildColors(track, scheme, lang)` now takes the language.
- **Tinted roles.** Each wash has a `hue` that tints `surface`, `surfaceAlt`, `surfaceRaised`, `border`, `borderStrong`, `disabledBg` and the skeletons (light: near-white with a hint of the hue; dark: deep coloured cards). New roles: `bar` (top app bar, bottom tab bars, sticky footers) and `inputBg` (text fields).
- **Heroes.** English adult is now violet → magenta → deep orange (#6D28D9 → #A21CAF → #C2410C) and teen teal → blue → violet (#0F766E → #1D4ED8 → #6D28D9), replacing the dark navy and dark green.
- **Chrome.** The active bottom tab is a solid primary pill with an `onPrimary` icon on a tinted bar. `Tabs` items take `skill` (Practice Speak/Listen/Write and Writing Plan/Write/Check use their skill colours). `SectionHeader` titles get a short primary accent bar; overlines use `primaryText`. Text fields fill with `inputBg` and take the primary colour on focus; typed answers sit on the writing tint.
- **Units.** `theme.colourful` is true for every track and language, so English units also cycle the candy colours.
- **Contrast.** Light status inks moved one step darker (success #166534, warning #92400E, danger #B91C1C, info #1D4ED8), teen `primaryText` and learner accents to teal 800, kids learner accent to #9A3412, so text stays >= 4.5:1 on the tinted pages. tests/tokens.test.ts checks every track × scheme × language: text, muted text, accents and status inks on every wash stop, bars and inputs, and that washes and English heroes are not grey or dark navy.
- Unit descriptions on the Course tab are no longer cut to two lines.
