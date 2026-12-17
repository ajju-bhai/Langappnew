import React, { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { speedReadiness } from '../../core/play/speed';
import { Badge, PressableScale, Text } from '../../components';
import { useTheme } from '../../design/theme';
import type { CandyColor } from '../../design/tokens';
import { useCourse, useProgress, useSpelling } from '../../state/hooks';
import { kidsCopy } from '../kids/copy';
import { KidsPicture } from '../kids/KidsPicture';
import { CandyBubble, CornerBadge } from '../kids/parts';
import { matchCopy } from './copy';
import { kidsGames, lockedLine } from './logic';

/** Bubble pictures are dropped when a tile is narrower than this (very small phones), so titles never break mid-word. */
const BUBBLE_MIN_TILE = 150;

function GameTile({ candy, picture, title, label, badge, locked, showBubble, onPress, testID }: { candy: CandyColor; picture: string; title: string; label: string; badge?: number; locked?: boolean; showBubble: boolean; onPress: () => void; testID: string }) {
  const theme = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      style={{
        flex: 1,
        minHeight: theme.minTarget,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: showBubble ? 'flex-start' : 'center',
        gap: 6,
        paddingVertical: 6,
        paddingHorizontal: theme.spacing.sm,
        borderRadius: theme.radius.lg,
        backgroundColor: candy.container,
        borderWidth: 2,
        borderColor: candy.edge,
        borderBottomWidth: 5,
      }}
    >
      {showBubble ? (
        <View>
          <CandyBubble candy={candy} size={38} dim={locked}>
            <KidsPicture id={picture} size={24} />
          </CandyBubble>
          {locked ? <CornerBadge icon="lock" size={20} iconColor={theme.colors.bg} style={{ right: -6, bottom: -4, backgroundColor: theme.colors.text }} /> : null}
        </View>
      ) : null}
      <Text variant="label" color={candy.onContainer} align={showBubble ? 'left' : 'center'} style={{ flexShrink: 1 }}>
        {title}
      </Text>
      {badge && badge > 0 ? <Badge count={badge} tone="primary" style={{ position: 'absolute', top: -8, right: -6 }} /> : null}
    </PressableScale>
  );
}

/**
 * Kids map: Spelling bee and Quick match side by side, half width each, in the space the Spelling bee card used to take.
 * Quick match stays tappable when locked: its screen says how many more words unlock it.
 */
export function KidsGamesRow() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const info = useCourse();
  const { progress } = useProgress();
  const spelling = useSpelling();
  const ready = useMemo(() => (info ? speedReadiness(info.course, progress, 'kids') : { ready: false, have: 0, need: 8 }), [info, progress]);
  const games = kidsGames({ hasSpelling: spelling.words.length > 0, canMatch: ready.ready, need: ready.need });
  const gap = theme.spacing.sm;
  const usable = Math.min(width, 640) - theme.layout.gutter * 2;
  const tileWidth = games.length > 1 ? (usable - gap) / 2 : usable;
  const showBubble = tileWidth >= BUBBLE_MIN_TILE;
  const mc = matchCopy.kids;

  return (
    <View style={{ flexDirection: 'row', gap }} testID="kids-games">
      {games.map((g) =>
        g.key === 'spelling' ? (
          <GameTile
            key="spelling"
            candy={theme.candy.sun}
            picture="bee"
            title={kidsCopy.spellingTitle}
            label={`${kidsCopy.spellingTitle}. ${spelling.overview.due > 0 ? kidsCopy.spellingDue(spelling.overview.due) : kidsCopy.spellingBody}`}
            badge={spelling.overview.due}
            showBubble={showBubble}
            onPress={() => router.push('/spelling')}
            testID="kids-spelling"
          />
        ) : (
          <GameTile
            key="match"
            candy={theme.candy.berry}
            picture="clock"
            title={mc.title}
            label={g.locked ? `${mc.title}. ${lockedLine(g.need, true)}` : `${mc.title}. ${mc.howTo}`}
            locked={g.locked}
            showBubble={showBubble}
            onPress={() => router.push('/match')}
            testID="kids-match"
          />
        ),
      )}
    </View>
  );
}
