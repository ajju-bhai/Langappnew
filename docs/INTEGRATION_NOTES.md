# Integration notes (WP8)

From WP1b
- Remove legacy `@/ui/theme` provider and extra legacy fonts (Baloo 600, SpaceGrotesk 500) from app/_layout.tsx once legacy screens are deleted.
- tokens.ts added to tsconfig.core.json (done).

From WP7
- Wrap kids layout: `<DailyLimitGuard><Stack screenOptions={{ headerShown: false }} /></DailyLimitGuard>` in app/kids/_layout.tsx (src/features/parent/DailyLimitGuard.tsx).
- Kids tabs must open grown-up area via `router.push('/kids/parent/gate')`.
- Old app/kids/parent.tsx deleted by WP7.
- AgeBand in core only '4-8'|'9-15'|'16+' while UI says 4–10/11–17/18+ — consider widening.
- Mascot/sticker art imports `@/ui/illustrations` — keep that folder (or move with imports).
- Picture SVG ids need `registerSvgRenderer` at startup (WP3 provides function).
- Delete app/welcome.tsx.
- Maestro parent_gate uses deep link wordtrail://kids/parent/gate (scheme must be "wordtrail" in app.json).

From WP6
- Delete app/adult, src/ui/adult/logic, tests/adult.test.ts (moved to tests/learn.logic.test.ts).
- Learn layout: Stack with (tabs)/ index, course, practice, profile; stack routes unit/[unitId], review, settings.
- Switch learner → router.replace('/onboarding/profile') (check useLearn.ts switchLearner fits WP7 onboarding).
- Verify settings honesty note matches speech layer.
- Unit test-out scope = unit id; level skip scope = level id — lesson/test/[scopeId] must accept both.

From WP4b
- tests/content.test.ts "stub levels are coming_soon" is stale (teen levels now available) — update.
- Old content-coverage tests expecting legacy kids/adult data are stale — update to new content.

From WP3
- Call registerKidsIllustrations() (src/ui/illustrations/kids.tsx) at startup in app/_layout.tsx.
- Point core STICKERS (src/core/engine/progress.ts) at KIDS_STICKERS (src/features/kids/stickers.ts) — 40 stickers (beware core importing features; maybe move list into core).
- Delete app/kids/lesson/[lessonId].tsx and app/kids/complete.tsx (legacy).
- Picture tint lacks 'neutral' → add to pictureTints in design system.
- Kids "Say it" could use SpeakPanel once WP2 lands.
- tests/engine.test.ts hung — investigate (possibly content loop).
- Kids layout must be wrapped in DailyLimitGuard (WP7) and kids tabs need grown-up entry → /kids/parent/gate.

From WP2
- app.json: add expo-speech-recognition plugin + RECORD_AUDIO (per PLAN §8).
- Kids lessons go to /lesson/results (sticker award there) — delete legacy kids lesson/complete screens.
- src/exercises/pictures.tsx registers Illustration from @/ui/illustrations lazily — keep path.
- Wire Settings offline model download → triggerOfflineModelDownload from src/speech/recognizer.
- WP7 placement can use LessonPlayer allowDontKnow.

From WP5a/WP5b
- b1.ts exports helpers used by b2/c1 — keep.
- tests/content.test.ts stale assertions: lessonAfter a2 stub, B1-C1 coming_soon, kids title; tests/adult.test.ts path test (delete; moved).
- legacy.ts id mapping: ea.u2.* → en-adult.a1.u7.l1/.l2; ea.u3.* → en-adult.a1.u9.l2/.l3 — update + migration tests.
- Full test:core run >120s — check engine.test hang.
