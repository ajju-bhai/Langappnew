import React, { useMemo, useRef, useState } from 'react';
import { TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import {
  blankedExample,
  buildSpellingSession,
  checkSpellingAnswer,
  fillGaps,
  isWordKnown,
  scriptOf,
  spellingDiff,
  spellingKey,
  summarizeSpelling,
  type SpellingItem,
  type SpellingStage,
  type SpellingSummary,
} from '@/core';
import { AppBar, AudioButton, Button, Card, Dialog, EmptyState, HeroPill, HeroSurface, PressableScale, ProgressBar, Screen, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon } from '@/icons/Icon';
import { TileBuilder } from '@/exercises/TilesExercises';
import { optionTint } from '@/exercises/parts';
import { useHaptics } from '@/exercises/feedback';
import { PictureById } from '@/exercises/pictures';
import { usePrefs, useSpelling } from '@/state/hooks';
import { spellingCopy as copy, stepLabel } from './copy';
import { answerRun, isRetry, runFinished, startRun, type RunState } from './logic/run';

type Phase = { kind: 'hub' } | { kind: 'play'; run: RunState; startedAt: number } | { kind: 'done'; summary: SpellingSummary; missed: string[] };

/** Spelling practice: a hub with word lists, a session (tiles, typing, pick the spelling, fill the gaps) and a result. */
export function SpellingScreen() {
  const router = useRouter();
  const sp = useSpelling();
  const [phase, setPhase] = useState<Phase>({ kind: 'hub' });
  const [quitOpen, setQuitOpen] = useState(false);
  const kids = sp.track === 'kids';
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const begin = (opts: { stage?: SpellingStage; reviewOnly?: boolean } = {}) => {
    const items = buildSpellingSession(opts.stage ? opts.stage.words : sp.words, sp.records, { lang: sp.lang, track: sp.track, now: Date.now(), reviewOnly: opts.reviewOnly, seed: Date.now() % 100000 });
    if (items.length) setPhase({ kind: 'play', run: startRun(items), startedAt: Date.now() });
  };

  if (phase.kind === 'play') {
    const finish = (run: RunState) => {
      const summary = summarizeSpelling(run.results);
      sp.save(run.results, summary, Math.max(1, Math.round((Date.now() - phase.startedAt) / 60_000)));
      const missed = run.results.filter((r) => !r.firstTry).map((r) => run.queue.find((q) => q.key === r.key)?.word.word ?? '');
      setPhase({ kind: 'done', summary, missed: missed.filter(Boolean) });
    };
    return (
      <>
        <Session
          run={phase.run}
          kids={kids}
          lang={sp.lang}
          locale={sp.ttsLocale}
          onClose={() => setQuitOpen(true)}
          onNext={(correct) => {
            const run = answerRun(phase.run, correct, sp.lang, sp.track);
            if (runFinished(run)) finish(run);
            else setPhase({ ...phase, run });
          }}
        />
        <Dialog
          visible={quitOpen}
          title={copy.quitTitle}
          message={copy.quitBody}
          onClose={() => setQuitOpen(false)}
          actions={[
            { label: copy.quit, variant: 'secondary', onPress: () => (setQuitOpen(false), setPhase({ kind: 'hub' })) },
            { label: copy.keep, onPress: () => setQuitOpen(false) },
          ]}
        />
      </>
    );
  }
  if (phase.kind === 'done') return <Result summary={phase.summary} missed={phase.missed} kids={kids} onAgain={() => begin()} onDone={() => setPhase({ kind: 'hub' })} />;
  return <Hub sp={sp} kids={kids} onBack={back} onStart={begin} />;
}

function Hub({ sp, kids, onBack, onStart }: { sp: ReturnType<typeof useSpelling>; kids: boolean; onBack: () => void; onStart: (o?: { stage?: SpellingStage; reviewOnly?: boolean }) => void }) {
  const theme = useTheme();
  const { overview } = sp;
  const appBar = <AppBar title={kids ? copy.kidsTitle : copy.title} onBack={onBack} />;
  if (sp.words.length === 0) {
    return (
      <Screen appBar={appBar}>
        <EmptyState icon="pencil" title={copy.title} message={copy.empty} />
      </Screen>
    );
  }
  const stats: Array<{ label: string; value: number }> = [
    { label: copy.known, value: overview.known },
    { label: copy.learning, value: overview.learning },
    { label: copy.bestRun, value: sp.bestRun },
  ];
  return (
    <Screen appBar={appBar} gap={theme.layout.cardGap} testID="spelling-hub">
      <HeroSurface sparkles={kids} padding={theme.spacing.base}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <PictureById id="bee" size={38} />
          </View>
          <Text variant="body" color={theme.hero.on} style={{ flex: 1 }}>
            {overview.due > 0 ? copy.dueLine(overview.due) : kids ? copy.kidsHeroBody : copy.heroBody}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
          {stats.map((s) => (
            <View key={s.label} accessible accessibilityLabel={`${s.label}: ${s.value}`} style={{ flex: 1, paddingVertical: 8, borderRadius: theme.radius.md, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center' }}>
              <Text variant="stat" color={theme.hero.on}>
                {String(s.value)}
              </Text>
              <Text variant="caption" color={theme.hero.onMuted} numberOfLines={1}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>
        <Button label={kids ? copy.kidsStart : copy.start} variant="onHero" size="lg" icon="play" fullWidth onPress={() => onStart()} style={{ marginTop: theme.spacing.md }} testID="spelling-start" />
        {overview.due > 0 ? <Button label={copy.missed(overview.due)} variant="glass" icon="repeat" fullWidth onPress={() => onStart({ reviewOnly: true })} style={{ marginTop: theme.spacing.sm }} /> : null}
      </HeroSurface>

      <Text variant="overline" color="textMuted" accessibilityRole="header">
        {copy.stages}
      </Text>
      {sp.stages.map((stage, i) => {
        const known = stage.words.filter((w) => isWordKnown(sp.records[spellingKey(sp.lang, w.word)])).length;
        const candy = theme.candy[(['sun', 'berry', 'sky', 'grass', 'rose', 'teal'] as const)[i % 6]];
        return (
          <Card
            key={stage.id}
            onPress={() => onStart({ stage })}
            accessibilityLabel={`${stage.title}. ${stage.tip}. ${copy.stageKnown(known, stage.words.length)}`}
            // Each word list is filled with its own candy colour; the badge sits on the plain surface.
            style={{ gap: theme.spacing.sm, backgroundColor: candy.container, borderColor: kids ? candy.edge : candy.container }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
              <View style={{ width: 44, height: 44, borderRadius: kids ? 22 : theme.radius.md, backgroundColor: theme.colors.surface, borderWidth: kids ? 2 : 0, borderColor: candy.edge, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant="title" color={candy.onContainer}>
                  {stage.words[0]?.word.slice(0, scriptOf(stage.words[0]?.word ?? '') === 'latin' ? 1 : 2) ?? ''}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="title">{stage.title}</Text>
                <Text variant="caption" color={candy.onContainer}>
                  {copy.stageKnown(known, stage.words.length)}
                </Text>
              </View>
              <Icon name="chevron" size={22} color={candy.onContainer} />
            </View>
            <Text variant="bodySm" color="textMuted">
              {stage.tip}
            </Text>
            <ProgressBar value={stage.words.length ? known / stage.words.length : 0} height={6} color={candy.edge} trackColor={theme.colors.surface} label={stage.title} />
          </Card>
        );
      })}
    </Screen>
  );
}

/** One question at a time. `onNext(correct)` moves on after the learner has seen the feedback. */
function Session({ run, kids, lang, locale, onClose, onNext }: { run: RunState; kids: boolean; lang: string; locale: string; onClose: () => void; onNext: (correct: boolean) => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const h = useHaptics();
  const { prefs } = usePrefs();
  const item = run.queue[run.pos]!;
  const retry = isRetry(run);
  const [answer, setAnswer] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const total = run.queue.length;
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 760;

  const check = () => {
    if (answer === null) return;
    const ok = checkSpellingAnswer(item.word.word, answer, lang);
    setChecked(ok);
    if (ok) h.success();
    else h.warning();
  };
  const next = () => {
    const ok = checked === true;
    setAnswer(null);
    setChecked(null);
    onNext(ok);
  };

  const example = blankedExample(item.word);
  const prompt = item.mode === 'choose' ? copy.choose : item.mode === 'gaps' ? copy.gaps : kids ? copy.kidsListen : copy.listen;
  const praise = copy.kidsRight[run.pos % copy.kidsRight.length];
  const locked = checked !== null;

  const footer = !locked ? (
    <Button label={copy.check} size="lg" fullWidth disabled={answer === null || answer.length === 0} onPress={check} testID="spelling-check" />
  ) : (
    <Animated.View entering={reduce ? undefined : FadeInDown.duration(220)} style={{ gap: theme.spacing.sm, padding: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: checked ? theme.colors.successContainer : theme.colors.dangerContainer }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <Icon name={checked ? 'check-circle' : 'close-circle'} size={26} color={checked ? 'success' : 'danger'} />
        <Text variant="title" color={checked ? 'onSuccessContainer' : 'onDangerContainer'} style={{ flex: 1 }}>
          {checked ? (kids ? praise : copy.right) : kids ? copy.kidsWrong : copy.wrong}
        </Text>
        {checked && run.run + 1 >= 3 && !retry ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name="flame" size={18} color="streak" />
            <Text variant="label" color="onSuccessContainer">
              {copy.rightSoFar(run.run + 1)}
            </Text>
          </View>
        ) : null}
      </View>
      {!checked ? <DiffWord target={item.word.word} attempt={answer ?? ''} lang={lang} kids={kids} /> : null}
      {!checked && !retry ? (
        <Text variant="bodySm" color="onDangerContainer">
          {copy.retryLater}
        </Text>
      ) : null}
      <Button label={run.pos >= total - 1 && (checked || retry) ? copy.finish : copy.next} size="lg" fullWidth onPress={next} testID="spelling-next" />
    </Animated.View>
  );

  return (
    <Screen
      appBar={<AppBar title={stepLabel(run.pos, total)} onBack={onClose} backLabel="Stop" />}
      footer={footer}
      gap={theme.spacing.lg}
      keyboardAvoiding
      testID="spelling-session"
    >
      <ProgressBar value={run.pos / total} height={kids ? 12 : 8} label="Spelling progress" />
      <Animated.View key={`${run.pos}-${item.key}`} entering={reduce ? undefined : FadeIn.duration(240)} style={{ gap: theme.spacing.lg }}>
        <View style={{ alignItems: 'center', gap: theme.spacing.md }}>
          {retry || item.review ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: theme.radius.pill, backgroundColor: theme.colors.warningContainer }}>
              <Icon name="repeat" size={14} color="onWarningContainer" />
              <Text variant="caption" color="onWarningContainer">
                {retry ? copy.againItem : copy.review}
              </Text>
            </View>
          ) : null}
          {/* On a short or narrow phone the picture sits beside the sound buttons, so the letter tiles stay above the Check button. */}
          <View style={{ flexDirection: compact ? 'row' : 'column', alignItems: 'center', gap: compact ? 12 : theme.spacing.md }}>
            {item.word.imageId ? <PictureById id={item.word.imageId} size={compact ? 76 : kids ? 132 : 96} /> : null}
            <View style={{ flexDirection: 'row', gap: compact ? 10 : 16 }}>
              <AudioButton text={item.word.word} lang={locale} rate={prefs.speechRate} autoPlay={prefs.autoplay} size={kids && !compact ? 'lg' : 'md'} label="Play the word" />
              <AudioButton text={item.word.word} lang={locale} slow size={kids && !compact ? 'lg' : 'md'} variant="tonal" label="Play slowly" />
            </View>
          </View>
          <Text variant="label" color="textMuted" align="center">
            {prompt}
          </Text>
          {example ? (
            <Text variant={kids ? 'h3' : 'title'} align="center">
              {example}
            </Text>
          ) : null}
          {item.word.meaning && (lang !== 'en' || !example) && !(kids && item.word.imageId) ? (
            <Text variant="bodySm" color="textMuted" align="center">
              {copy.means(item.word.meaning)}
            </Text>
          ) : null}
        </View>
        <Answer key={`${run.pos}-${item.key}`} item={item} kids={kids} locked={locked} correct={checked} onAnswer={setAnswer} onSubmit={() => (locked ? undefined : check())} />
      </Animated.View>
    </Screen>
  );
}

function Answer({ item, kids, locked, correct, onAnswer, onSubmit }: { item: SpellingItem; kids: boolean; locked: boolean; correct: boolean | null; onAnswer: (a: string | null) => void; onSubmit: () => void }) {
  if (item.mode === 'tiles') {
    const tiles = (item.tiles ?? []).map((label, i) => ({ id: `t${i}`, label }));
    return <TileBuilder tiles={tiles} variant={kids ? 'kids' : 'pro'} locked={locked} correct={correct} need={item.letters.length} slots={item.letters.length} hint={copy.kidsListen} onChange={(l) => onAnswer(l ? l.join('') : null)} />;
  }
  if (item.mode === 'choose') return <Choose item={item} kids={kids} locked={locked} onAnswer={onAnswer} />;
  if (item.mode === 'gaps') return <Gaps item={item} kids={kids} locked={locked} correct={correct} onAnswer={onAnswer} />;
  return <Typed kids={kids} locked={locked} correct={correct} onAnswer={onAnswer} onSubmit={onSubmit} />;
}

function Typed({ kids, locked, correct, onAnswer, onSubmit }: { kids: boolean; locked: boolean; correct: boolean | null; onAnswer: (a: string | null) => void; onSubmit: () => void }) {
  const theme = useTheme();
  const [text, setText] = useState('');
  const ref = useRef<TextInput>(null);
  const tint = optionTint(theme, 0, kids);
  const border = locked ? (correct ? theme.colors.success : theme.colors.danger) : tint.edge;
  return (
    <TextInput
      ref={ref}
      value={text}
      autoFocus
      editable={!locked}
      onChangeText={(t) => {
        setText(t);
        onAnswer(t.trim() ? t : null);
      }}
      onSubmitEditing={onSubmit}
      placeholder={copy.typeHere}
      placeholderTextColor={theme.colors.textMuted}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      autoComplete="off"
      returnKeyType="done"
      accessibilityLabel={copy.typeHere}
      style={{
        minHeight: kids ? 72 : 60,
        borderRadius: theme.radius.md,
        borderWidth: 2,
        borderColor: border,
        backgroundColor: locked ? (correct ? theme.colors.successContainer : theme.colors.dangerContainer) : tint.bg,
        color: theme.colors.text,
        paddingHorizontal: theme.spacing.base,
        fontSize: kids ? 30 : 26,
        fontFamily: theme.type.h3.fontFamily,
        textAlign: 'center',
        letterSpacing: 1,
      }}
    />
  );
}

function Choose({ item, kids, locked, onAnswer }: { item: SpellingItem; kids: boolean; locked: boolean; onAnswer: (a: string | null) => void }) {
  const theme = useTheme();
  const h = useHaptics();
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <View style={{ gap: theme.spacing.sm }}>
      {(item.options ?? []).map((opt, i) => {
        const isPick = picked === opt;
        const tint = optionTint(theme, i, kids);
        const isRight = opt === item.word.word;
        const showRight = locked && isRight;
        const showWrong = locked && isPick && !isRight;
        // Options sit on soft tints; the pick is solid with a target mark, right and wrong pair colour with an icon.
        const bg = showRight ? theme.colors.successContainer : showWrong ? theme.colors.dangerContainer : isPick ? tint.solid : tint.bg;
        const edge = showRight ? theme.colors.success : showWrong ? theme.colors.danger : isPick ? (kids ? tint.edge : theme.colors.primaryPressed) : tint.bg;
        const lip = showRight || showWrong || isPick ? edge : tint.edge;
        const ink = showRight ? 'onSuccessContainer' : showWrong ? 'onDangerContainer' : isPick ? tint.onSolid : 'text';
        return (
          <PressableScale
            key={opt}
            disabled={locked}
            accessibilityRole="radio"
            accessibilityState={{ selected: isPick, disabled: locked }}
            accessibilityLabel={opt.split('').join(' ')}
            onPress={() => {
              h.tap();
              setPicked(opt);
              onAnswer(opt);
            }}
            style={{ minHeight: kids ? 72 : 60, borderRadius: theme.radius.md, borderWidth: 2, borderBottomWidth: kids ? 5 : 3, borderColor: edge, borderBottomColor: lip, backgroundColor: bg, opacity: locked && !showRight && !showWrong ? 0.6 : 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.spacing.base, flexDirection: 'row', gap: theme.spacing.sm }}
          >
            <Text variant={kids ? 'h2' : 'h3'} color={ink} style={{ letterSpacing: 1 }}>
              {opt}
            </Text>
            {showRight ? <Icon name="check-circle" size={22} color="onSuccessContainer" /> : showWrong ? <Icon name="close-circle" size={22} color="onDangerContainer" /> : isPick ? <Icon name="target" size={22} color={tint.onSolid} /> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

function Gaps({ item, kids, locked, correct, onAnswer }: { item: SpellingItem; kids: boolean; locked: boolean; correct: boolean | null; onAnswer: (a: string | null) => void }) {
  const theme = useTheme();
  const h = useHaptics();
  const gaps = item.gaps ?? [];
  const [picks, setPicks] = useState<Array<string | null>>(() => gaps.map(() => null));
  const active = picks.findIndex((p) => p === null);
  const latin = scriptOf(item.word.word) === 'latin';
  const update = (next: Array<string | null>) => {
    setPicks(next);
    onAnswer(next.every((p) => p !== null) ? fillGaps(item, next as string[]) : null);
  };
  const size = kids ? 58 : 46;
  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View accessibilityLabel="The word with missing letters" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
        {item.letters.map((l, i) => {
          const g = gaps.indexOf(i);
          if (g < 0)
            return (
              <View key={i} style={{ minWidth: size * 0.8, height: size, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant={kids ? 'h1' : 'h2'}>{latin ? l.toLowerCase() : l}</Text>
              </View>
            );
          const pick = picks[g];
          const isActive = g === active && !locked;
          const edge = locked ? (correct ? theme.colors.success : theme.colors.danger) : isActive ? theme.colors.primary : theme.colors.borderStrong;
          return (
            <PressableScale
              key={i}
              disabled={locked || pick === null}
              accessibilityRole="button"
              accessibilityLabel={pick ? `Letter ${pick}. Tap to clear.` : 'Missing letter'}
              onPress={() => update(picks.map((p, k) => (k === g ? null : p)))}
              style={{ minWidth: size, height: size, paddingHorizontal: 4, borderRadius: theme.radius.sm, borderWidth: 2, borderStyle: pick ? 'solid' : 'dashed', borderColor: edge, backgroundColor: pick ? theme.colors.primaryContainer : kids ? theme.colors.surfaceAlt : theme.colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text variant={kids ? 'h1' : 'h2'} color={pick ? 'onPrimaryContainer' : 'textSubtle'}>
                {pick ?? '?'}
              </Text>
            </PressableScale>
          );
        })}
      </View>
      {!locked && active >= 0 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: theme.spacing.md }}>
          {(item.gapOptions?.[active] ?? []).map((opt, i) => {
            const tint = optionTint(theme, i, kids);
            return (
            <PressableScale
              key={opt}
              accessibilityRole="button"
              accessibilityLabel={`Letter ${opt}`}
              onPress={() => {
                h.tap();
                update(picks.map((p, k) => (k === active ? opt : p)));
              }}
              style={{ minWidth: kids ? 72 : 60, height: kids ? 72 : 60, borderRadius: theme.radius.md, borderWidth: 2, borderBottomWidth: kids ? 5 : 3, borderColor: tint.bg, borderBottomColor: tint.edge, backgroundColor: tint.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}
            >
              <Text variant={kids ? 'h1' : 'h2'}>{opt}</Text>
            </PressableScale>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

/** The right spelling with the letters the learner got wrong picked out. */
function DiffWord({ target, attempt, lang, kids }: { target: string; attempt: string; lang: string; kids: boolean }) {
  const theme = useTheme();
  const marks = useMemo(() => spellingDiff(target, attempt, lang), [target, attempt, lang]);
  return (
    <View accessible accessibilityLabel={`${target}, spelled ${Array.from(target).join(' ')}`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'center', paddingVertical: 4 }}>
      {marks.map((m, i) => (
        <View key={i} style={{ paddingHorizontal: 5, paddingVertical: 2, borderRadius: theme.radius.sm, backgroundColor: m.mark === 'fix' ? theme.colors.danger : theme.colors.surface, borderBottomWidth: m.mark === 'fix' ? 0 : 2, borderColor: theme.colors.border }}>
          <Text variant={kids ? 'h1' : 'h2'} color={m.mark === 'fix' ? 'onDanger' : 'text'}>
            {m.letter}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Result({ summary, missed, kids, onAgain, onDone }: { summary: SpellingSummary; missed: string[]; kids: boolean; onAgain: () => void; onDone: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  return (
    <Screen
      appBar={<AppBar title={kids ? copy.kidsDoneTitle : copy.doneTitle} onBack={onDone} />}
      footer={
        <View style={{ gap: theme.spacing.sm }}>
          <Button label={copy.again} size="lg" icon="repeat" fullWidth onPress={onAgain} testID="spelling-again" />
          <Button label={copy.done} variant="secondary" size="lg" fullWidth onPress={onDone} />
        </View>
      }
      gap={theme.layout.cardGap}
      testID="spelling-result"
    >
      <HeroSurface sparkles padding={theme.spacing.xl}>
        <View style={{ alignItems: 'center', gap: theme.spacing.sm }}>
          <View style={{ flexDirection: 'row', gap: 8 }} accessible accessibilityLabel={`${summary.stars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <Animated.View key={n} entering={reduce ? undefined : FadeIn.delay(n * 180).duration(300)}>
                <Icon name={n <= summary.stars ? 'star' : 'star-outline'} size={n === 2 ? 64 : 52} color={n <= summary.stars ? 'star' : theme.hero.onMuted} />
              </Animated.View>
            ))}
          </View>
          <Text variant="h2" color={theme.hero.on} align="center">
            {copy.firstTry(summary.firstTry, summary.total)}
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <HeroPill>
              <Icon name="sparkles" size={15} color={theme.hero.on} />
              <Text variant="caption" color={theme.hero.on}>
                {copy.xp(summary.xp)}
              </Text>
            </HeroPill>
            {summary.bestRun >= 2 ? (
              <HeroPill>
                <Icon name="flame" size={15} color={theme.hero.on} />
                <Text variant="caption" color={theme.hero.on}>
                  {copy.rightSoFar(summary.bestRun)}
                </Text>
              </HeroPill>
            ) : null}
          </View>
        </View>
      </HeroSurface>
      {missed.length > 0 ? (
        <Card tint="warning" style={{ gap: theme.spacing.sm }}>
          <Text variant="title">{copy.toPractise}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            {missed.map((w) => (
              <View key={w} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface }}>
                <Text variant={kids ? 'h3' : 'title'} color="onWarningContainer">
                  {w}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <Card tone="success">
          <Text variant="title" color="onSuccessContainer" align="center">
            {copy.allRight}
          </Text>
        </Card>
      )}
    </Screen>
  );
}
