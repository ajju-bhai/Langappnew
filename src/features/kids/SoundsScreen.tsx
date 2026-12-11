import React, { useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { AudioButton, BottomSheet, Button, PressableScale, Screen, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { useCourse, useProgress } from '../../state/hooks';
import type { PhonemeInfo } from '../../core';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { lessonForGrapheme, soundsOrder } from './logic';

const COLUMNS = 4;
const GAP = 8;

function display(g: string): string {
  return g.length === 1 ? `${g.toUpperCase()}${g}` : g;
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

  const grid = (list: string[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {list.map((g) => {
        const p = table.find((x) => x.grapheme === g)!;
        const done = learned(g);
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
              borderBottomWidth: 5,
              borderColor: done ? theme.colors.success : theme.colors.borderStrong,
              backgroundColor: done ? theme.colors.successContainer : theme.colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="h1" color={done ? 'onSuccessContainer' : 'text'}>
              {display(g)}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );

  const lesson = chosen && info ? lessonForGrapheme(info.course, chosen.grapheme) : undefined;

  return (
    <Screen edges={['top', 'left', 'right']} gap={theme.spacing.base} appBar={<View style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.sm }}><Text variant="h1">{copy.soundsTitle}</Text><Text variant="body" color="textMuted">{copy.soundsHint}</Text></View>}>
      <Text variant="h3">{copy.letters}</Text>
      {grid(letters)}
      {digraphs.length > 0 ? (
        <>
          <Text variant="h3">{copy.digraphs}</Text>
          {grid(digraphs)}
        </>
      ) : null}

      <BottomSheet visible={chosen !== null} onClose={() => setChosen(null)} title={chosen ? display(chosen.grapheme) : undefined} scroll>
        {chosen ? (
          <View style={{ alignItems: 'center', gap: theme.spacing.base, paddingBottom: theme.spacing.base }}>
            <KidsPicture id={chosen.anchorImage} size={120} label={chosen.anchor} />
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
