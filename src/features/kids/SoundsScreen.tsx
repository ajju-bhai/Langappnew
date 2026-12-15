import React, { useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { AudioButton, BottomSheet, Button, HeroSurface, PressableScale, ProgressBar, Screen, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { candyAt } from '../../design/tokens';
import { Icon, type IconName } from '../../icons/Icon';
import { useCourse, useProgress } from '../../state/hooks';
import type { PhonemeInfo } from '../../core';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { lessonForGrapheme, soundsOrder } from './logic';
import { letterFace } from '../../exercises/logic/letterFace';
import { CandyBubble, CornerBadge } from './parts';

const COLUMNS = 4;
const GAP = 10;

function display(g: string): string {
  return letterFace(g);
}

export function SoundsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const info = useCourse();
  const { progress } = useProgress();
  const [chosen, setChosen] = useState<PhonemeInfo | null>(null);

  const table = info?.course.phonics ?? [];
  const { letters, digraphs } = useMemo(() => soundsOrder(table.map((p) => p.grapheme)), [table]);
  const tile = Math.floor((width - theme.layout.gutter * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const lang = info?.ttsLocale ?? 'en-US';

  const learned = (g: string) => {
    const lesson = info ? lessonForGrapheme(info.course, g) : undefined;
    return lesson ? progress.completedLessons[lesson.id] !== undefined : false;
  };

  const grid = (list: string[], offset: number) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {list.map((g, i) => {
        const p = table.find((x) => x.grapheme === g)!;
        const done = learned(g);
        const candy = candyAt(offset + i, theme.scheme);
        return (
          <PressableScale
            key={g}
            onPress={() => setChosen(p)}
            accessibilityRole="button"
            accessibilityLabel={`Letter ${g}${done ? ', learned' : ''}`}
            style={{
              width: tile,
              minHeight: Math.max(tile, theme.minTarget),
              borderRadius: theme.radius.lg,
              borderWidth: 2,
              borderBottomWidth: 6,
              borderColor: done ? candy.edge : candy.container,
              borderBottomColor: candy.edge,
              backgroundColor: done ? candy.fill : theme.colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="h1" color={done ? candy.onFill : candy.onContainer}>
              {display(g)}
            </Text>
            {done ? <CornerBadge icon="star" size={24} iconColor={theme.colors.onPrimary} style={{ right: -6, top: -6, backgroundColor: theme.colors.star }} /> : null}
          </PressableScale>
        );
      })}
    </View>
  );

  const heading = (icon: IconName, label: string, i: number) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
      <CandyBubble candy={candyAt(i, theme.scheme)} size={40}>
        <Icon name={icon} size={22} color={candyAt(i, theme.scheme).onContainer} />
      </CandyBubble>
      <Text variant="h3">{label}</Text>
    </View>
  );

  const all = [...letters, ...digraphs];
  const learnedCount = all.filter(learned).length;

  const lesson = chosen && info ? lessonForGrapheme(info.course, chosen.grapheme) : undefined;

  return (
    <Screen edges={['top', 'left', 'right']} gap={theme.spacing.base}>
      <HeroSurface sparkles padding={theme.spacing.lg} style={{ marginTop: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="h1" color={theme.hero.on} accessibilityRole="header">
              {copy.soundsTitle}
            </Text>
            <Text variant="body" color={theme.hero.onMuted}>
              {copy.soundsHint}
            </Text>
          </View>
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="h1" color={theme.hero.on}>
              Aa
            </Text>
          </View>
        </View>
        {all.length > 0 ? (
          <View style={{ gap: 6, marginTop: theme.spacing.md }}>
            <ProgressBar value={learnedCount / all.length} height={12} color={theme.hero.on} trackColor={theme.hero.glass} label={copy.soundsTitle} />
            <Text variant="caption" color={theme.hero.on}>
              {copy.lettersLearned(learnedCount, all.length)}
            </Text>
          </View>
        ) : null}
      </HeroSurface>
      {heading('phonics', copy.letters, 1)}
      {grid(letters, 0)}
      {digraphs.length > 0 ? (
        <>
          {heading('sparkles', copy.digraphs, 2)}
          {grid(digraphs, letters.length)}
        </>
      ) : null}

      <BottomSheet visible={chosen !== null} onClose={() => setChosen(null)} title={chosen ? display(chosen.grapheme) : undefined} scroll>
        {chosen ? (
          <View style={{ alignItems: 'center', gap: theme.spacing.base, paddingBottom: theme.spacing.base }}>
            <CandyBubble candy={candyAt(all.indexOf(chosen.grapheme), theme.scheme)} size={150}>
              <KidsPicture id={chosen.anchorImage} size={112} label={chosen.anchor} />
            </CandyBubble>
            <Text variant="h2">{chosen.anchor}</Text>
            <Text variant="body" color="textMuted" align="center">
              {chosen.mouthHint}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: theme.spacing.base }}>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <AudioButton text={chosen.ttsSound} lang={lang} size="lg" label={`${copy.sound}: ${chosen.grapheme}`} />
                <Text variant="label">{copy.sound}</Text>
              </View>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <AudioButton text={chosen.letterName} lang={lang} size="lg" variant="tonal" label={`${copy.name}: ${chosen.grapheme}`} />
                <Text variant="label">{copy.name}</Text>
              </View>
              <View style={{ alignItems: 'center', gap: 4 }}>
                <AudioButton text={chosen.anchor} lang={lang} size="lg" variant="tonal" label={`${copy.word}: ${chosen.anchor}`} />
                <Text variant="label">{copy.word}</Text>
              </View>
            </View>
            {lesson ? (
              <Button
                label={copy.sayIt}
                icon="mic"
                fullWidth
                onPress={() => {
                  setChosen(null);
                  router.push(`/lesson/${lesson.id}`);
                }}
              />
            ) : null}
          </View>
        ) : null}
      </BottomSheet>
    </Screen>
  );
}
