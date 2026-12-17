import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { HeroSurface, PressableScale, ProgressBar, Screen, Text } from '../../components';
import { useTheme } from '../../design/theme';
import { candyAt } from '../../design/tokens';
import { Icon, type IconName } from '../../icons/Icon';
import { useProgress } from '../../state/hooks';
import { playCopy } from '../play/copy';
import { QuestsCard } from '../play/QuestsCard';
import { LeagueCard } from '../play/LeagueCard';
import { useStreakCalendar } from '../play/StreakCalendarSheet';
import { kidsCopy as copy } from './copy';
import { KidsPicture } from './KidsPicture';
import { CandyBubble } from './parts';
import { KIDS_STICKERS } from './stickers';

const COLUMNS = 3;
const GAP = 12;

/** One count on the rewards header (stars, streak, stickers). */
function HeroStat({ icon, iconColor, value, label, onPress, hint, testID }: { icon: IconName; iconColor: string; value: string; label: string; onPress?: () => void; hint?: string; testID?: string }) {
  const theme = useTheme();
  const box = { flex: 1, alignItems: 'center' as const, gap: 2, minHeight: theme.minTarget, paddingVertical: theme.spacing.md, paddingHorizontal: 2, borderRadius: theme.radius.md, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder };
  const body = (
    <>
      <Icon name={icon} size={30} color={iconColor} />
      <Text variant="stat" color={theme.hero.on}>
        {value}
      </Text>
      <Text variant="caption" color={theme.hero.onMuted} align="center" numberOfLines={2}>
        {label}
      </Text>
    </>
  );
  if (onPress) {
    return (
      <PressableScale accessibilityRole="button" accessibilityLabel={`${value} ${label}`} accessibilityHint={hint} onPress={onPress} style={box} testID={testID}>
        {body}
      </PressableScale>
    );
  }
  return (
    <View accessible accessibilityLabel={`${value} ${label}`} style={box}>
      {body}
    </View>
  );
}

export function RewardsScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { progress, streakNow } = useProgress();
  const owned = KIDS_STICKERS.filter((s) => progress.stickers.includes(s.id)).length;
  const usable = Math.min(width, theme.layout.maxContentWidth) - theme.layout.gutter * 2;
  const cell = Math.floor((usable - GAP * (COLUMNS - 1)) / COLUMNS);
  const pic = Math.min(88, cell - 24);
  const berry = theme.candy.berry;
  const calendar = useStreakCalendar();

  return (
    <Screen edges={['top', 'left', 'right']} gap={theme.spacing.base}>
      <HeroSurface sparkles padding={theme.spacing.lg} style={{ marginTop: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginBottom: theme.spacing.base }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="h1" color={theme.hero.on} accessibilityRole="header">
              {copy.rewardsTitle}
            </Text>
            <Text variant="body" color={theme.hero.onMuted}>
              {copy.rewardsHint}
            </Text>
          </View>
          <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: theme.hero.glass, borderWidth: 2, borderColor: theme.hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="trophy" size={40} color={theme.colors.star} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <HeroStat icon="star" iconColor={theme.colors.star} value={`${progress.stars}`} label={copy.stars} />
          <HeroStat icon="flame" iconColor={streakNow > 0 ? theme.colors.streak : theme.hero.onMuted} value={`${streakNow}`} label={copy.streak} onPress={calendar.open} hint={playCopy.kids.calendarHint} testID="kids-rewards-streak" />
          <HeroStat icon="sticker" iconColor={theme.hero.on} value={`${owned}`} label={copy.stickers} />
        </View>
      </HeroSurface>

      <QuestsCard />

      <LeagueCard />

      <View style={{ gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <CandyBubble candy={berry} size={40}>
            <Icon name="sticker" size={22} color={berry.onContainer} />
          </CandyBubble>
          <Text variant="h3" style={{ flex: 1 }} accessibilityLabel={copy.stickerCount(owned, KIDS_STICKERS.length)}>
            {copy.stickers}
          </Text>
          <Text variant="label" color={berry.onContainer}>{`${owned} / ${KIDS_STICKERS.length}`}</Text>
        </View>
        <ProgressBar value={KIDS_STICKERS.length ? owned / KIDS_STICKERS.length : 0} height={14} color={berry.fill} trackColor={berry.container} label={copy.stickers} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
        {KIDS_STICKERS.map((s, i) => {
          const has = progress.stickers.includes(s.id);
          const candy = candyAt(i, theme.scheme);
          return (
            <View
              key={s.id}
              accessible
              accessibilityLabel={has ? s.label : `${s.label}. ${copy.stickerLocked}`}
              style={{
                width: cell,
                alignItems: 'center',
                gap: 6,
                padding: 10,
                borderRadius: theme.radius.lg,
                borderWidth: 2,
                borderStyle: has ? 'solid' : 'dashed',
                borderBottomWidth: has ? 6 : 2,
                borderColor: has ? candy.edge : theme.colors.borderStrong,
                backgroundColor: has ? candy.container : theme.colors.surfaceAlt,
              }}
            >
              <View style={{ width: pic, height: pic, alignItems: 'center', justifyContent: 'center' }}>
                {has ? (
                  <KidsPicture id={s.imageId} size={pic} />
                ) : (
                  <View style={{ width: pic - 16, height: pic - 16, borderRadius: (pic - 16) / 2, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                    <Text variant="h1" color="textMuted">
                      ?
                    </Text>
                  </View>
                )}
              </View>
              {has ? (
                <Text variant="caption" align="center" color={candy.onContainer} numberOfLines={2}>
                  {s.label}
                </Text>
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <Icon name="lock" size={16} color="textMuted" />
                  <Text variant="caption" color="textMuted">
                    {copy.stickerLockedShort}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {calendar.ui}
    </Screen>
  );
}
