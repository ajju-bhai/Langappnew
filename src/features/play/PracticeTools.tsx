import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { courseWords, isWeak } from '../../core/play/words';
import { speedReadiness } from '../../core/play/speed';
import { Card, IconBadge, SectionHeader, Text, toneColors } from '../../components';
import { useTheme } from '../../design/theme';
import { useActiveProfile, useCourse, useCourseSrs, usePractice, useProgress, useSpelling } from '../../state/hooks';
import { toolsCopy } from './copy';
import { gridRows, practiceTools, type ToolKey, type ToolTile } from './logic';

const ROUTES: Record<ToolKey, string> = {
  spelling: '/spelling',
  speed: '/match',
  words: '/learn/words',
  mistakes: '/lesson/mistakes',
};

/** One tool: a tile filled with its skill colour, the icon on a plain badge, a title that wraps and a status line. */
export function ToolCard({ tile, onPress }: { tile: ToolTile; onPress: () => void }) {
  const theme = useTheme();
  const pair = toneColors(theme, tile.tone);
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${tile.title}. ${tile.caption}`}
      testID={`tool-${tile.key}`}
      style={{ flex: 1, gap: theme.spacing.sm, backgroundColor: pair.bg, borderColor: pair.bg }}
    >
      <IconBadge icon={tile.icon} tone={tile.muted ? 'neutral' : tile.tone} size={44} onTint />
      <Text variant="title">{tile.title}</Text>
      <Text variant="caption" color={pair.fg}>
        {tile.caption}
      </Text>
    </Card>
  );
}

/** A 2x2 grid of tiles; the last row keeps half width when it has one tile. */
export function ToolGrid({ tiles, onPress }: { tiles: ToolTile[]; onPress: (key: ToolKey) => void }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.md }}>
      {gridRows(tiles, 2).map((row) => (
        <View key={row.map((t) => t.key).join('-')} style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'stretch' }}>
          {row.map((t) => (
            <ToolCard key={t.key} tile={t} onPress={() => onPress(t.key)} />
          ))}
          {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

/** Practice tab (teens and adults): Spelling, Speed round, My words and Fix mistakes. */
export function PracticeTools() {
  const router = useRouter();
  const theme = useTheme();
  const profile = useActiveProfile();
  const info = useCourse();
  const { progress } = useProgress();
  const spelling = useSpelling();
  const practice = usePractice();
  const { allCards } = useCourseSrs();
  const course = info?.course;
  const track = profile?.track ?? 'adult';

  const tiles = useMemo(() => {
    const rows = course ? courseWords(course, progress, allCards) : [];
    const speed = course ? speedReadiness(course, progress, track) : { ready: false, need: 8, have: 0 };
    return practiceTools({
      spelling: { due: spelling.overview.due, known: spelling.overview.known, total: spelling.words.length > 0 ? spelling.overview.total : 0 },
      speed: { ready: speed.ready, need: speed.need, best: practice.speedBest },
      words: { count: rows.length, weak: rows.filter(isWeak).length },
      mistakes: practice.mistakeCount,
    });
  }, [course, progress, allCards, track, spelling.overview, spelling.words.length, practice.speedBest, practice.mistakeCount]);

  return (
    <View style={{ gap: theme.spacing.md }} testID="practice-tools">
      <SectionHeader title={toolsCopy.heading} />
      <ToolGrid tiles={tiles} onPress={(key) => router.push(ROUTES[key])} />
    </View>
  );
}
