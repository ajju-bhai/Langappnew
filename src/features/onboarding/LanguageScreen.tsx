import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Button, PressableScale, Screen, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { candyAt, heroFor } from '@/design/tokens';
import { GradientPanel } from '@/features/profiles/parts';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';
import { LANGUAGE_OPTIONS, type LanguageOption } from './logic/options';

/** The first letters and sounds of each new-script path, as colourful tiles. */
const PREVIEW: Record<string, { title: string; tiles: string[]; label: string; kids: string; grown: string }> = {
  fr: {
    title: 'Where French starts',
    tiles: ['A', 'B', 'C', 'É', 'Ç', 'ou', 'on'],
    label: 'Letters, accents and French sounds first',
    kids: 'Letters and sounds first, with pictures and games.',
    grown: 'Everyone starts with the alphabet, accents and the sounds French makes, then words and conversations. Already know some? Take the level check at the end.',
  },
  hi: {
    title: 'Where Hindi starts',
    tiles: ['अ', 'आ', 'क', 'ख', 'का', 'कि', 'की'],
    label: 'Devanagari letters and vowel signs first',
    kids: 'Letters and sounds first, with pictures and games.',
    grown: 'Everyone starts with the Devanagari letters and the vowel signs (मात्राएँ), then words and conversations. You can type answers in Hindi or in English letters. Already know some? Take the level check at the end.',
  },
  ta: {
    title: 'Where Tamil starts',
    tiles: ['அ', 'ஆ', 'க', 'ங', 'கா', 'கி', 'கீ'],
    label: 'Tamil letters and vowel signs first',
    kids: 'Letters and sounds first, with pictures and games.',
    grown: 'Everyone starts with the Tamil letters (உயிர், மெய்) and the vowel signs, then words and conversations. You can type answers in Tamil or in English letters. Already know some? Take the level check at the end.',
  },
  de: {
    title: 'Where German starts',
    tiles: ['A', 'B', 'C', 'Ä', 'Ö', 'Ü', 'ß'],
    label: 'The alphabet, umlauts and German sounds first',
    kids: 'Letters and sounds first, with pictures and games.',
    grown: 'Everyone starts with the alphabet, ä, ö, ü, ß and sounds like ei, ie and sch, then words with der, die and das, then conversations. No umlaut keys? Type ae, oe, ue and ss. Already know some? Take the level check at the end.',
  },
  ja: {
    title: 'Where Japanese starts',
    tiles: ['あ', 'い', 'う', 'ア', 'イ', 'ウ', '日'],
    label: 'Hiragana first, then katakana, then first kanji',
    kids: 'Hiragana and their sounds first, with pictures and games.',
    grown: 'Everyone starts with hiragana, then katakana and a first handful of kanji, then words and conversations. You can type answers in kana or in English letters (romaji). Already know some? Take the level check at the end.',
  },
};

function LanguageCard({ option: o, selected, onPress }: { option: LanguageOption; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { colors } = theme;
  const { draft } = useOnboarding();
  const track = draft.track ?? 'adult';
  const hero = heroFor(track, theme.scheme, o.lang);
  const accent = hero.stops[1];
  return (
    <PressableScale
      onPress={onPress}
      testID={`lang-${o.lang}`}
      accessibilityRole="radio"
      accessibilityLabel={`${o.title}. ${o.blurb[track]}`}
      accessibilityState={{ selected, checked: selected }}
      style={{
        flexDirection: 'row',
        minHeight: 116,
        borderRadius: theme.radius.xl,
        borderWidth: selected ? 3 : 1.5,
        borderColor: selected ? (theme.isDark ? colors.primary : accent) : colors.borderStrong,
        backgroundColor: colors.surface,
        overflow: 'hidden',
        ...(selected ? theme.elevation.e2 : null),
      }}
    >
      <GradientPanel stops={hero.stops} style={{ width: 100, gap: 2 }}>
        <Text allowFontScaling={false} style={{ fontSize: 42, lineHeight: 52 }}>
          {o.glyph}
        </Text>
        <Text variant="label" color={hero.on} allowFontScaling={false}>
          {o.nativeName}
        </Text>
      </GradientPanel>
      <View style={{ flex: 1, padding: theme.spacing.base, gap: 6, justifyContent: 'center' }}>
        <Text variant="title">{o.title}</Text>
        <Text variant="bodySm" color={selected ? 'text' : 'textMuted'}>
          {o.blurb[track]}
        </Text>
      </View>
      <View style={{ justifyContent: 'center', paddingRight: theme.spacing.base }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            borderWidth: 2,
            borderColor: selected ? colors.primary : colors.borderStrong,
            backgroundColor: selected ? colors.primary : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {selected ? <Icon name="check" size={18} color={colors.onPrimary} /> : null}
        </View>
      </View>
    </PressableScale>
  );
}

/** "What do you want to learn?" English, French, Hindi, Tamil or German. The new languages start from the alphabet for everyone. */
export function LanguageScreen() {
  const theme = useTheme();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { draft, set } = useOnboarding();
  const kids = draft.track === 'kids';
  const preview = PREVIEW[draft.lang];

  return (
    <Screen
      appBar={<StepHeader step={2} total={5} onBack={() => router.back()} />}
      gap={theme.spacing.base}
      footer={<Button label="Continue" size="lg" fullWidth onPress={() => router.push('/onboarding/profile')} testID="lang-continue" />}
    >
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h1" accessibilityRole="header">
          {kids ? 'Which language?' : 'What do you want to learn?'}
        </Text>
        <Text variant="body" color="textMuted">
          You can add more languages later, on the same learner.
        </Text>
      </View>
      <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.base }}>
        {LANGUAGE_OPTIONS.map((o, i) => (
          <Animated.View key={o.lang} entering={reduce ? undefined : FadeInDown.delay(80 * i).duration(260)}>
            <LanguageCard option={o} selected={draft.lang === o.lang} onPress={() => set({ lang: o.lang })} />
          </Animated.View>
        ))}
      </View>
      {preview ? (
        <Animated.View key={draft.lang} entering={reduce ? undefined : FadeInDown.duration(260)} style={{ gap: theme.spacing.sm, marginTop: theme.spacing.sm }} testID={`lang-${draft.lang}-preview`}>
          <Text variant="h3" accessibilityRole="header">
            {preview.title}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityLabel={preview.label}>
            {preview.tiles.map((g, i) => {
              const c = candyAt(i, theme.scheme);
              return (
                <View key={g} style={{ minWidth: 44, height: 48, paddingHorizontal: 10, borderRadius: 14, backgroundColor: c.fill, borderBottomWidth: 4, borderBottomColor: c.edge, alignItems: 'center', justifyContent: 'center' }}>
                  <Text variant="title" color={c.onFill} allowFontScaling={false}>
                    {g}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text variant="bodySm" color="textMuted">
            {kids ? preview.kids : preview.grown}
          </Text>
        </Animated.View>
      ) : null}
    </Screen>
  );
}
