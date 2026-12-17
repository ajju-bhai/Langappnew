import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { useRouter } from 'expo-router';
import { speedConfig, speedDeck, speedReadiness, speedRemainingMs, speedXp, startSpeed, tapSpeed, tickSpeed, type SpeedSide, type SpeedState } from '../../core/play/speed';
import { AppBar, Button, EmptyState, HeroPill, HeroSurface, ProgressBar, Screen, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { Icon } from '../../icons/Icon';
import { ResultsView } from '../../exercises/ResultsView';
import { useHaptics } from '../../exercises/feedback';
import { speakText } from '../../speech/tts';
import { useActiveProfile, useCourse, usePractice, usePrefs, useProgress } from '../../state/hooks';
import { KidsStatPill } from '../kids/parts';
import { matchCopyFor } from './copy';
import { lockedLine, matchResultView, secondsLeft, timerWarning } from './logic';
import { SpeedBoard, type MatchFlash } from './SpeedBoard';

type Phase = { name: 'intro' } | { name: 'play' } | { name: 'done'; matches: number; misses: number; bestCombo: number; prevBest: number; xp: number };

const FLASH_MS = 380;
const TICK_MS = 250;

/**
 * Quick match (kids) / Speed round (teens and adults): match words met in this course to pictures or meanings
 * before time runs out. Root route /match, wrapped in the daily limit guard.
 */
export function MatchScreen() {
  const theme = useTheme();
  const kids = theme.isKids;
  const c = matchCopyFor(kids);
  const router = useRouter();
  const h = useHaptics();
  const { prefs } = usePrefs();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress, streakNow } = useProgress();
  const practice = usePractice();
  const track = profile?.track ?? 'adult';
  const course = info?.course;
  const config = speedConfig(track);

  const readiness = useMemo(() => (course ? speedReadiness(course, progress, track) : { ready: false, have: 0, need: 8 }), [course, progress, track]);
  const [phase, setPhase] = useState<Phase>({ name: 'intro' });
  const [game, setGame] = useState<SpeedState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [flash, setFlash] = useState<MatchFlash | null>(null);
  const warned = useRef(false);
  const saved = useRef(false);
  const startedAt = useRef(0);

  const home = kids ? '/kids' : '/learn/practice';
  const leave = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(home);
  }, [router, home]);

  const start = useCallback(() => {
    if (!course) return;
    const seed = Math.floor(Math.random() * 2 ** 31);
    const deck = speedDeck(course, progress, track, seed);
    if (deck.length === 0) return;
    const t = Date.now();
    startedAt.current = t;
    warned.current = false;
    saved.current = false;
    setFlash(null);
    setNow(t);
    setGame(startSpeed(deck, { ...config, seed, now: t }));
    setPhase({ name: 'play' });
  }, [course, progress, track, config]);

  // The clock: re-render a few times a second and end the round when time is up.
  useEffect(() => {
    if (phase.name !== 'play') return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setGame((g) => (g ? tickSpeed(g, t) : g));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [phase.name]);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(id);
  }, [flash]);

  const remaining = game ? speedRemainingMs(game, now) : config.durationMs;
  const warning = timerWarning(remaining, kids);
  useEffect(() => {
    if (warning && !warned.current) {
      warned.current = true;
      AccessibilityInfo.announceForAccessibility(c.hurry);
    }
  }, [warning, c.hurry]);

  // Save once when the round ends.
  useEffect(() => {
    if (phase.name !== 'play' || !game?.done || saved.current) return;
    saved.current = true;
    const prevBest = practice.speedBest;
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000));
    const xp = practice.save('speed', speedXp(game.matches, practice.roundXpToday), minutes, { matches: game.matches });
    setPhase({ name: 'done', matches: game.matches, misses: game.misses, bestCombo: game.bestCombo, prevBest, xp });
  }, [phase.name, game, practice]);

  const onTap = useCallback(
    (side: SpeedSide, slot: number) => {
      if (!game || game.done) return;
      const t = Date.now();
      const sel = game.selected;
      const next = tapSpeed(game, side, slot, t);
      if (next.last && next.last !== game.last && next.last.at === t && sel) {
        const leftSlot = next.last.left;
        const rightSlot = next.last.right;
        const li = game.left[leftSlot];
        const ri = game.right[rightSlot];
        const lText = li === null || li === undefined ? '' : game.deck[li]!.word;
        const rText = ri === null || ri === undefined ? '' : game.deck[ri]!.match;
        setFlash({ kind: next.last.kind, left: { slot: leftSlot, text: lText }, right: { slot: rightSlot, text: rText }, at: t });
        if (next.last.kind === 'match') h.success();
        else if (!kids) h.warning();
      } else {
        h.tap();
      }
      setGame(next);
      setNow(t);
    },
    [game, h, kids],
  );

  const speak = useCallback((word: string) => speakText(word, { lang: info?.ttsLocale ?? 'en-US', rate: prefs.speechRate }), [info?.ttsLocale, prefs.speechRate]);

  if (phase.name === 'done') {
    const view = matchResultView({ matches: phase.matches, misses: phase.misses, bestCombo: phase.bestCombo, prevBest: phase.prevBest, kids });
    return (
      <ResultsView
        title={c.title}
        accuracy={view.accuracy}
        stars={view.stars}
        xp={phase.xp}
        correct={phase.matches}
        total={phase.matches + (kids ? 0 : phase.misses)}
        mistakes={[]}
        showMistakes={false}
        streak={streakNow}
        score={{ ring: view.ring, big: view.big, small: view.small, label: view.label }}
        cheer={view.headline}
        banner={view.banner}
        chips={!kids && phase.bestCombo >= 2 ? [{ icon: 'flame', label: c.bestCombo(phase.bestCombo), tone: 'info' }] : undefined}
        primary={{ label: c.again, onPress: start }}
        secondary={{ label: c.back, onPress: leave }}
      />
    );
  }

  if (phase.name === 'play' && game) {
    const secs = secondsLeft(remaining);
    return (
      <Screen scroll={false} appBar={<AppBar title={c.title} onBack={leave} backLabel={c.stop} />} gap={kids ? theme.spacing.md : theme.spacing.sm} testID="match-play">
        {kids ? (
          <View style={{ gap: theme.spacing.xs }}>
            <View accessible accessibilityRole="timer" accessibilityLabel={c.timeLeftLabel(secs)} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <Icon name="timer" size={26} color={warning ? 'warning' : 'textMuted'} />
              <ProgressBar value={remaining / config.durationMs} tone={warning ? 'warning' : 'primary'} height={14} style={{ flex: 1 }} />
              <Text variant="statSm" color="text" style={{ minWidth: 40, textAlign: 'right' }}>
                {c.secondsLeft(secs)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.sm }}>
              <KidsStatPill compact icon="star" value={game.matches} label={c.headline(game.matches)} bg={theme.candy.sun.container} edge={theme.candy.sun.edge} ink={theme.candy.sun.onContainer} iconColor={theme.colors.star} />
              <Text variant="caption" color="textMuted" style={{ flexShrink: 1 }}>
                {c.howTo}
              </Text>
            </View>
          </View>
        ) : (
          <HeroSurface radius={theme.radius.lg} padding={theme.spacing.sm} style={{ paddingHorizontal: theme.spacing.xs }} testID="match-hero">
            {/* One slim row (matched, combo, time bar, seconds) so the board keeps its room on small phones. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <HeroPill>
                <Icon name="check-circle" size={16} color={theme.hero.on} />
                <Text variant="label" color={theme.hero.on} accessibilityLabel={c.matched(game.matches)} accessibilityLiveRegion="polite">
                  {String(game.matches)}
                </Text>
              </HeroPill>
              {game.combo >= 2 ? (
                <HeroPill>
                  <Icon name="flame" size={16} color={theme.colors.star} />
                  <Text variant="label" color={theme.hero.on}>
                    {c.combo(game.combo)}
                  </Text>
                </HeroPill>
              ) : null}
              <View accessible accessibilityRole="timer" accessibilityLabel={c.timeLeftLabel(secs)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                <Icon name="timer" size={20} color={warning ? theme.colors.star : theme.hero.on} />
                <ProgressBar value={remaining / config.durationMs} height={10} color={warning ? theme.colors.star : theme.hero.on} trackColor={theme.hero.glass} style={{ flex: 1 }} />
                <Text variant="statSm" color={theme.hero.on} style={{ minWidth: 40, textAlign: 'right' }}>
                  {c.secondsLeft(secs)}
                </Text>
              </View>
            </View>
          </HeroSurface>
        )}
        <SpeedBoard state={game} onTap={onTap} flash={flash} onSpeak={kids ? speak : undefined} />
      </Screen>
    );
  }

  const bar = <AppBar title={c.title} onBack={leave} />;
  if (!course || !readiness.ready) {
    return (
      <Screen appBar={bar} testID="match-locked">
        <EmptyState icon="lock" title={c.lockedTitle} message={`${lockedLine(readiness.need, kids)}. ${c.lockedBody}`} actionLabel={c.toLessons} onAction={() => router.replace(kids ? '/kids' : '/learn/course')} />
      </Screen>
    );
  }

  return (
    <Screen appBar={bar} gap={theme.layout.cardGap} footer={<Button label={c.start} icon="play" size="lg" fullWidth onPress={start} testID="match-start" />} testID="match-intro">
      <HeroSurface sparkles={kids} padding={theme.spacing.lg}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
          <View style={{ width: 56, height: 56, borderRadius: kids ? 28 : theme.radius.lg, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="timer" size={30} color={theme.hero.on} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="h3" color={theme.hero.on} accessibilityRole="header">
              {c.title}
            </Text>
            {practice.speedBest > 0 ? (
              <Text variant="bodySm" color={theme.hero.onMuted}>
                {c.best(practice.speedBest)}
              </Text>
            ) : null}
          </View>
        </View>
        <Text variant="body" color={theme.hero.on} style={{ marginTop: theme.spacing.base }}>
          {c.intro}
        </Text>
      </HeroSurface>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <Icon name="sparkles" size={20} color="primaryText" />
          <Text variant="bodySm" color="textMuted" style={{ flex: 1 }}>
            {c.howTo}
          </Text>
        </View>
        {c.xpNote ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Icon name="star" size={20} color="star" />
            <Text variant="bodySm" color="textMuted" style={{ flex: 1 }}>
              {c.xpNote}
            </Text>
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
