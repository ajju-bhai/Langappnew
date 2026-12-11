# Phase B rules for all Sonnet builders

Read first: docs/PLAN.md (Opus plan), CONTRACTS.md (core/state API — source of truth), docs/DESIGN.md (design system usage).

Environment
- No network: never run npm install. RN/Expo type packages are not installed locally, so RN files can't be type-checked here; CI (GitHub Actions, Expo SDK 52) is the first real typecheck/bundle. Write careful, idiomatic SDK 52 code and double-check every import resolves to a real export.
- Global tsc + node 22 exist; `npm run test:core` runs all pure tests. Keep it green. Pure helpers must not import React/RN.
- Do not git commit or push. Touch ONLY the paths your work package owns (see PLAN §7 and your prompt). If you need something outside your paths, write it in your final report instead.
- tsconfig.core.json is owned by the integrator: if you add a pure logic folder that needs testing, add its path to tsconfig.core.json "include" by appending ONLY (re-read the file right before editing).

Content rules (content agents)
- Real, correct, natural English. No placeholders, no "lorem", "TODO", "sample", "example sentence". British/International English spelling consistently (colour, favourite) — keep it consistent within the pack.
- Use builders from src/core/content/packs/en/builders.ts; never hand-write ids.
- Images: only picture ids that exist in the picture registry (src/core/media/pictures*.ts). Emoji must be Unicode 11 or lower (the validator warns otherwise).
- Glossary entries for new vocabulary next to the level file (see how index.ts merges glossaries).
- Set the level/unit status to 'available' for content you complete; leave 'coming_soon' only where PLAN allows.
- validatePack must report 0 errors and 0 warnings for your pack.

Screen rules (screen agents)
- Use ONLY the design system (src/components, src/design, src/icons). No raw hex, no emoji in UI chrome.
- Target device: Samsung Galaxy A12 (≈360×800 dp, 3-button navigation bar, text scale up to 1.3). Every screen must fit 360 dp width: no fixed widths on buttons/cards, flex layouts that wrap, long labels wrap to two lines instead of overflowing, bottom action areas sit above the navigation bar using safe-area insets (useSafeAreaInsets), scroll when content is taller than the screen.
- Keep animations as designed (confetti, pulses, sheet slides, button springs) — the user explicitly asked not to downgrade them. Respect the reduce-motion setting only via the existing helpers.
- Accessibility: accessibilityRole/Label/State on pressables, ≥48dp targets (kids ≥64dp), correctness never shown by colour alone.
- Copy: plain human wording via src/i18n/ui.en.ts keys where they exist; add new keys only in your own feature folder (e.g. src/features/kids/copy.ts) — do not edit ui.en.ts.
- Route names from PLAN §2 are fixed: /onboarding, /placement/[courseId], /lesson/[lessonId], /lesson/results, /lesson/test/[scopeId], /write/[exerciseId], /write/report, /kids/..., /kids/parent/..., /learn/...

Final report: files created/changed, test results, deviations, anything the integrator must do.
