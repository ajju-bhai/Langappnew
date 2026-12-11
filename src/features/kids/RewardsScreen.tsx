import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Card, Screen, StatTile, StreakFlame, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { Icon } from '../../icons/Icon';
import { useProgress } from '../../state/hooks';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { KIDS_STICKERS } from './stickers';

const COLUMNS = 3;
const GAP = 12;

export function RewardsScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { progress, streakNow } = useProgress();
  const owned = KIDS_STICKERS.filter((s) => progress.stickers.includes(s.id)).length;
  const cell = Math.floor((width - theme.layout.gutter * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const pic = Math.min(88, cell - 16);

  return (
    <Screen edges={['top', 'left', 'right']} gap={theme.spacing.base} appBar={<View style={{ paddingHorizontal: theme.layout.gutter, paddingVertical: theme.spacing.sm }}><Text variant="h1">{copy.rewardsTitle}</Text></View>}>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <StatTile label={copy.stars} value={progress.stars} icon="star" tone="warning" style={{ flex: 1 }} />
        <Card variant="outlined" padding="sm" style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={`${streakNow} ${copy.streak}`}>
          <StreakFlame days={streakNow} lit={streakNow > 0} size="md" />
          <Text variant="caption" color="textMuted" align="center">
            {copy.streak}
          </Text>
        </Card>
      </View>
      <Text variant="h3" accessibilityLabel={copy.stickerCount(owned, KIDS_STICKERS.length)}>
        {copy.stickers}: {owned} / {KIDS_STICKERS.length}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
        {KIDS_STICKERS.map((s) => {
          const has = progress.stickers.includes(s.id);
          return (
            <View
              key={s.id}
              accessible
              accessibilityLabel={has ? s.label : `${s.label}. ${copy.stickerLocked}`}
              style={{ width: cell, alignItems: 'center', gap: 4, padding: 8, borderRadius: theme.radius.lg, borderWidth: 2, borderColor: has ? theme.colors.primary : theme.colors.border, backgroundColor: has ? theme.colors.surface : theme.colors.surfaceAlt }}
            >
              <View style={{ width: pic, height: pic, alignItems: 'center', justifyContent: 'center' }}>
                {has ? <KidsPicture id={s.imageId} size={pic} /> : <Icon name="lock" size={36} color="textSubtle" />}
              </View>
              <Text variant="caption" align="center" color={has ? 'text' : 'textMuted'} numberOfLines={2}>
                {has ? s.label : '?'}
              </Text>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
