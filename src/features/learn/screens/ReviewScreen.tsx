import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import type { Grade } from '@/core';
import { AppBar, AudioButton, Button, Card, EmptyState, HeroSurface, Icon, PressableScale, ProgressBar, Screen, Text, useTheme } from '../components/ui';
import { useCourseSrs, usePrefs } from '@/state/hooks';
import { ListSkeleton } from '../components/Skeletons';
import { copy } from '../copy';
import { wordsCopy } from '@/features/play/copy';
import { nextIntervalLabel } from '../logic/path';
import { reviewCardView } from '../logic/practice';
import { useLearn, useLearnNav } from '../useLearn';

const GRADES: Array<{ grade: Grade; label: string }> = [
  { grade: 'again', label: copy.review.again },
  { grade: 'hard', label: copy.review.hard },
  { grade: 'good', label: copy.review.good },
  { grade: 'easy', label: copy.review.easy },
];

export function ReviewScreen() {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const { loading, info } = useLearn();
  const nav = useLearnNav();
  const { prefs } = usePrefs();
  // This course's cards only, so other languages' words never show up here without a meaning.
  const { cards, review, getDue, weak } = useCourseSrs();
  // ?set=weak practises the 10 weakest words of this course once each (from My words), due or not.
  const weakSet = useLocalSearchParams<{ set?: string }>().set === 'weak';
  const [weakIds] = useState<string[]>(() => (weakSet ? weak(10).map((c) => c.id) : []));
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [startTotal] = useState(() => (weakSet ? weakIds.length : getDue(Date.now()).length));

  const now = Date.now();
  const due = weakSet ? weakIds.slice(reviewed).map((id) => cards.find((c) => c.id === id)).filter((c): c is (typeof cards)[number] => !!c) : getDue(now);
  const card = due[0];
  const view = useMemo(() => (card ? reviewCardView(info?.course, card.id) : undefined), [card, info]);
  const bar = <AppBar title={weakSet ? wordsCopy.weakTitle : copy.review.title} subtitle={card ? copy.review.due.replace('{n}', String(due.length)) : undefined} onBack={nav.back} />;

  if (loading) {
    return (
      <Screen appBar={bar}>
        <ListSkeleton rows={2} height={200} />
      </Screen>
    );
  }

  if (weakSet && (!card || !view)) {
    const none = weakIds.length === 0;
    return (
      <Screen appBar={bar}>
        <EmptyState
          icon={none ? 'cards' : 'trophy'}
          title={none ? wordsCopy.weakEmptyTitle : copy.review.caughtTitle}
          message={none ? wordsCopy.weakEmptyBody : wordsCopy.weakDone(reviewed)}
          actionLabel={wordsCopy.toWords}
          onAction={nav.back}
        />
      </Screen>
    );
  }

  if (!card || !view) {
    const none = cards.length === 0;
    return (
      <Screen appBar={bar}>
        <EmptyState
          icon={none ? 'cards' : 'trophy'}
          title={none ? copy.review.emptyTitle : copy.review.caughtTitle}
          message={`${none ? copy.review.emptyBody : copy.review.caughtBody}${reviewed > 0 ? ` ${copy.review.doneCount.replace('{n}', String(reviewed))}` : ''}`}
          actionLabel={copy.review.toCourse}
          onAction={nav.course}
        />
      </Screen>
    );
  }

  const grade = (g: Grade) => {
    if (prefs.haptics) Haptics.selectionAsync().catch(() => undefined);
    review(card.id, g);
    setReviewed((n) => n + 1);
    setFlipped(false);
  };

  const footer = flipped ? (
    <View style={{ gap: theme.spacing.sm }}>
      <Text variant="label" color="textMuted" align="center">
        {copy.review.howWell}
      </Text>
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
        {GRADES.map(({ grade: g, label }) => {
          const tone = g === 'again' ? 'dangerContainer' : g === 'hard' ? 'warningContainer' : g === 'good' ? 'primaryContainer' : 'successContainer';
          const on = g === 'again' ? 'onDangerContainer' : g === 'hard' ? 'onWarningContainer' : g === 'good' ? 'onPrimaryContainer' : 'onSuccessContainer';
          const interval = nextIntervalLabel(card, g, now);
          return (
            <PressableScale
              key={g}
              accessibilityRole="button"
              accessibilityLabel={`${label}. ${copy.review.nextIn.replace('{t}', interval)}`}
              onPress={() => grade(g)}
              style={{ flex: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, borderRadius: theme.radius.md, backgroundColor: theme.colors[tone] }}
            >
              <Text variant="label" color={on} numberOfLines={1}>
                {label}
              </Text>
              <Text variant="caption" color={on} numberOfLines={1}>
                {interval}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  ) : (
    <Button label={copy.review.reveal} size="lg" fullWidth onPress={() => setFlipped(true)} />
  );

  const progress = startTotal > 0 ? Math.min(1, reviewed / (reviewed + due.length)) : 0;

  return (
    <Screen appBar={bar} footer={footer} gap={theme.layout.cardGap}>
      {theme.isKids ? (
        <ProgressBar value={progress} height={6} label="Review progress" />
      ) : (
        // Teens and adults: the session's progress sits on a slim hero strip.
        <HeroSurface radius={theme.radius.lg} padding={theme.spacing.md} testID="review-hero">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ width: 36, height: 36, borderRadius: theme.radius.md, backgroundColor: theme.hero.glass, borderWidth: 1, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="cards" size={20} color={theme.hero.on} />
            </View>
            <ProgressBar value={progress} height={8} color={theme.hero.on} trackColor={theme.hero.glass} label="Review progress" style={{ flex: 1 }} />
            <Text variant="label" color={theme.hero.on}>
              {copy.review.due.replace('{n}', String(due.length))}
            </Text>
          </View>
        </HeroSurface>
      )}
      <Animated.View key={card.id} entering={reduce ? undefined : FadeIn.duration(260)}>
        <Card
          variant="elevated"
          tint={theme.isKids ? undefined : flipped ? 'listening' : 'vocabulary'}
          padding="lg"
          onPress={() => setFlipped((f) => !f)}
          accessibilityLabel={flipped ? `${view.word}. ${view.meaning ?? copy.review.noMeaning}. Tap to hide.` : `${view.word}. ${copy.review.tapToReveal}`}
          style={{ minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.base }}
        >
          <Text variant="display" align="center" accessibilityRole="header">
            {view.word}
          </Text>
          {view.pos || view.ipa ? (
            <Text variant="bodySm" color="textMuted" align="center">
              {[view.pos, view.ipa].filter(Boolean).join('  ·  ')}
            </Text>
          ) : null}
          <AudioButton text={view.word} lang={info?.ttsLocale ?? 'en-US'} rate={prefs.speechRate} autoPlay={prefs.autoplay} size="lg" label={`Play ${view.word}`} />
          {flipped ? (
            <Animated.View entering={reduce ? undefined : FadeIn.duration(200)} style={{ alignItems: 'center', gap: theme.spacing.sm, alignSelf: 'stretch' }}>
              <Text variant="h3" align="center">
                {view.meaning ?? copy.review.noMeaning}
              </Text>
              {view.example ? (
                <Text variant="body" color="textMuted" align="center">
                  {`${copy.review.example}: ${view.example}`}
                </Text>
              ) : null}
              {view.synonyms && view.synonyms.length > 0 ? (
                <Text variant="bodySm" color="textMuted" align="center">
                  {copy.review.synonyms.replace('{list}', view.synonyms.join(', '))}
                </Text>
              ) : null}
            </Animated.View>
          ) : (
            <Text variant="bodySm" color="textMuted" align="center">
              {copy.review.tapToReveal}
            </Text>
          )}
        </Card>
      </Animated.View>
    </Screen>
  );
}
