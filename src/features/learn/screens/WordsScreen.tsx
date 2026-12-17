import React, { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';
import { courseWords, filterWords, isWeak, type WordFilter, type WordRow } from '@/core/play/words';
import { AppBar, AudioButton, Button, EmptyState, HeroPill, HeroSurface, Icon, SegmentedControl, Screen, Text, TextField, toneColors, useTheme } from '../components/ui';
import { useCourseSrs, usePrefs } from '@/state/hooks';
import { wordsCopy } from '@/features/play/copy';
import { strengthChip } from '@/features/play/logic';
import { ListSkeleton } from '../components/Skeletons';
import { useLearn, useLearnNav } from '../useLearn';

/** One word: a play button, the word, its meaning and how well it is known, on a row tinted by that strength. */
function WordItem({ row, lang, rate }: { row: WordRow; lang: string; rate: number }) {
  const theme = useTheme();
  const chip = strengthChip(row.strength);
  const pair = toneColors(theme, chip.tone);
  return (
    <View
      style={{ minHeight: theme.minTarget + 8, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: pair.bg }}
    >
      <AudioButton text={row.word} lang={lang} rate={rate} variant="tonal" label={wordsCopy.play(row.word)} />
      <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`${row.word}. ${row.meaning ?? wordsCopy.noMeaning}. ${chip.label}`}>
        <Text variant="title">{row.word}</Text>
        <Text variant="bodySm" color={chip.tone === 'neutral' ? 'textMuted' : 'text'}>
          {row.meaning ?? wordsCopy.noMeaning}
        </Text>
        <View style={{ flexDirection: 'row', marginTop: theme.spacing.xs }}>
          <View style={{ paddingHorizontal: theme.spacing.md, minHeight: 28, justifyContent: 'center', borderRadius: theme.radius.pill, backgroundColor: theme.colors.surface }}>
            <Text variant="label" color={chip.tone === 'neutral' ? 'text' : pair.fg}>
              {chip.label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/** The hero strip on top: how many words, and how many are weak and known. */
function WordsHero({ total, weak, known }: { total: number; weak: number; known: number }) {
  const theme = useTheme();
  const h = theme.hero;
  return (
    <HeroSurface radius={theme.radius.lg} padding={theme.spacing.md} testID="words-hero">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, flexGrow: 1, flexBasis: 150 }}>
          <View style={{ width: 44, height: 44, borderRadius: theme.radius.md, backgroundColor: h.glass, borderWidth: 1, borderColor: h.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="cards" size={24} color={h.on} />
          </View>
          <Text variant="title" color={h.on} style={{ flex: 1 }}>
            {wordsCopy.subtitle(total)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.xs }} accessible accessibilityLabel={wordsCopy.counts(weak, known)}>
          <HeroPill>
            <Icon name="repeat" size={14} color={h.on} />
            <Text variant="label" color={h.on}>{`${weak} ${wordsCopy.weak.toLowerCase()}`}</Text>
          </HeroPill>
          <HeroPill>
            <Icon name="check-circle" size={14} color={h.on} />
            <Text variant="label" color={h.on}>{`${known} ${wordsCopy.known.toLowerCase()}`}</Text>
          </HeroPill>
        </View>
      </View>
    </HeroSurface>
  );
}

/** My words (teens and adults): every word met in this course, searchable, filtered by strength, with weak-word practice. */
export function WordsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const nav = useLearnNav();
  const { loading, info, progress } = useLearn();
  const { prefs } = usePrefs();
  const { allCards, weak } = useCourseSrs();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<WordFilter>('all');
  const course = info?.course;
  const lang = course?.targetLang ?? 'en';

  const rows = useMemo(() => (course ? courseWords(course, progress, allCards) : []), [course, progress, allCards]);
  const counts = useMemo(() => ({ weak: rows.filter(isWeak).length, known: rows.filter((r) => r.strength === 'known').length }), [rows]);
  const shown = useMemo(() => filterWords(rows, query, filter, lang), [rows, query, filter, lang]);
  const canPractise = weak(10).length > 0;

  const bar = <AppBar title={wordsCopy.title} onBack={nav.back} />;
  if (loading) {
    return (
      <Screen appBar={bar}>
        <ListSkeleton rows={5} height={72} />
      </Screen>
    );
  }
  if (rows.length === 0) {
    return (
      <Screen appBar={bar}>
        <EmptyState icon="cards" title={wordsCopy.emptyTitle} message={wordsCopy.emptyBody} actionLabel={wordsCopy.backToPractice} onAction={nav.practice} />
      </Screen>
    );
  }

  return (
    <Screen
      scroll={false}
      appBar={bar}
      gap={theme.spacing.md}
      testID="words-screen"
      footer={<Button label={canPractise ? wordsCopy.practiseWeak : wordsCopy.noWeak} icon="repeat" fullWidth disabled={!canPractise} onPress={() => router.push('/learn/review?set=weak')} testID="words-practise-weak" />}
    >
      <WordsHero total={rows.length} weak={counts.weak} known={counts.known} />
      <TextField label={wordsCopy.search} value={query} onChangeText={setQuery} leadingIcon="search" autoCorrect={false} autoCapitalize="none" returnKeyType="search" testID="words-search" />
      <SegmentedControl<WordFilter>
        label={wordsCopy.filterLabel}
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: wordsCopy.all },
          { value: 'weak', label: wordsCopy.weak },
          { value: 'known', label: wordsCopy.known },
        ]}
      />
      <FlatList
        style={{ flex: 1 }}
        data={shown}
        keyExtractor={(r) => r.word}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
        renderItem={({ item }) => <WordItem row={item} lang={info?.ttsLocale ?? 'en-US'} rate={prefs.speechRate} />}
        ListEmptyComponent={<EmptyState icon="search" title={wordsCopy.noMatchTitle} message={wordsCopy.noMatchBody} />}
        initialNumToRender={12}
        windowSize={7}
      />
    </Screen>
  );
}
