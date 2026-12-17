import React, { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';
import { courseWords, filterWords, isWeak, type WordFilter, type WordRow } from '@/core/play/words';
import { AppBar, AudioButton, Button, Card, Chip, Divider, EmptyState, SegmentedControl, Screen, Text, TextField, useTheme } from '../components/ui';
import { useCourseSrs, usePrefs } from '@/state/hooks';
import { wordsCopy } from '@/features/play/copy';
import { strengthChip } from '@/features/play/logic';
import { ListSkeleton } from '../components/Skeletons';
import { useLearn, useLearnNav } from '../useLearn';

/** One word: a play button, the word, its meaning and how well it is known (the chip sits under the text so nothing is squeezed). */
function WordItem({ row, lang, rate, divider }: { row: WordRow; lang: string; rate: number; divider: boolean }) {
  const theme = useTheme();
  const chip = strengthChip(row.strength);
  return (
    <View>
      <View
        style={{ minHeight: theme.minTarget + 8, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.base }}
      >
        <AudioButton text={row.word} lang={lang} rate={rate} variant="tonal" label={wordsCopy.play(row.word)} />
        <View style={{ flex: 1, gap: 2 }} accessible accessibilityLabel={`${row.word}. ${row.meaning ?? wordsCopy.noMeaning}. ${chip.label}`}>
          <Text variant="title">{row.word}</Text>
          <Text variant="bodySm" color="textMuted">
            {row.meaning ?? wordsCopy.noMeaning}
          </Text>
          <View style={{ flexDirection: 'row', marginTop: theme.spacing.xs }}>
            <Chip variant="status" tone={chip.tone} label={chip.label} />
          </View>
        </View>
      </View>
      {divider ? <Divider inset={theme.spacing.base} /> : null}
    </View>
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

  const bar = <AppBar title={wordsCopy.title} subtitle={loading ? undefined : wordsCopy.subtitle(rows.length)} onBack={nav.back} />;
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
      <Text variant="caption" color="textMuted">
        {wordsCopy.counts(counts.weak, counts.known)}
      </Text>
      <Card variant="outlined" padding="none" style={{ flex: 1, overflow: 'hidden' }}>
        <FlatList
          data={shown}
          keyExtractor={(r) => r.word}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => <WordItem row={item} lang={info?.ttsLocale ?? 'en-US'} rate={prefs.speechRate} divider={index < shown.length - 1} />}
          ListEmptyComponent={<EmptyState icon="search" title={wordsCopy.noMatchTitle} message={wordsCopy.noMatchBody} />}
          initialNumToRender={12}
          windowSize={7}
        />
      </Card>
    </Screen>
  );
}
