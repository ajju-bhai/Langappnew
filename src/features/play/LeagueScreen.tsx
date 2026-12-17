import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppBar, Avatar, Banner, Card, EmptyState, IconBadge, Screen, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { candyAt, familyHero, learnerColors, type CandyColor } from '@/design/tokens';
import { Icon } from '@/icons/Icon';
import type { LeagueBoard, LeagueRow } from '@/core/play/league';
import { useActiveProfile, useFamilyLeague } from '@/state/hooks';
import { CandyBubble } from '@/features/kids/parts';
import { ParentGateModal } from '@/features/parent/ParentGateModal';
import { revokeParentAccess } from '@/features/parent/parentSession';
import { markPickerHandled } from '@/features/profiles/launch';
import { GradientPanel, RingedAvatar, TRACK_TINT } from '@/features/profiles/parts';
import { avatarEmoji, quickSwitchNeedsGate, trackLabel } from '@/features/profiles/logic/learners';
import { leagueCopyFor } from './copy';
import { lastWeekLine, leagueAward, leagueRowLabel, type LeagueAward } from './logic';

/** IconBadge tone (teens and adults) for each award. */
const AWARD_TONE = { gold: 'warning', silver: 'neutral', bronze: 'speaking', steady: 'success' } as const;

/** Candy family (kids) for each award. */
function awardCandy(award: LeagueAward, candy: ReturnType<typeof useTheme>['candy']): CandyColor {
  return award.kind === 'gold' ? candy.sun : award.kind === 'silver' ? candy.sky : award.kind === 'bronze' ? candy.rose : candy.grass;
}

/** The place marker at the start of a row: the award icon, or the rank number. `onTint`: the row is tinted (pro). */
export function PlaceBadge({ row, size, onTint = false }: { row: LeagueRow; size: number; onTint?: boolean }) {
  const theme = useTheme();
  const award = leagueAward(row, theme.isKids);
  if (theme.isKids) {
    if (award) {
      const c = awardCandy(award, theme.candy);
      return (
        <CandyBubble candy={c} size={size}>
          <Icon name={award.icon} size={Math.round(size * 0.52)} color={c.onContainer} />
        </CandyBubble>
      );
    }
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.surface, borderWidth: 3, borderColor: theme.colors.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
        <Text variant="label" maxFontSizeMultiplier={1.1}>
          {row.rank}
        </Text>
      </View>
    );
  }
  if (award) {
    const badge = <IconBadge icon={award.icon} tone={AWARD_TONE[award.kind]} size={onTint ? size - 4 : size} shape="circle" />;
    // On a tinted row a white ring keeps the medal apart from the row colour.
    return onTint ? <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>{badge}</View> : badge;
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: onTint ? theme.colors.surface : theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
      <Text variant="statSm" color="textMuted" maxFontSizeMultiplier={1.1}>
        {row.rank}
      </Text>
    </View>
  );
}

/** The learner's track as a small pill in their track colours. */
export function TrackPill({ track, onTint = false }: { track: LeagueRow['track']; onTint?: boolean }) {
  const theme = useTheme();
  const lc = learnerColors[track][theme.scheme];
  return (
    <View style={{ paddingHorizontal: 8, minHeight: 22, justifyContent: 'center', borderRadius: 999, backgroundColor: onTint ? theme.colors.surface : lc.container }}>
      <Text variant="caption" style={{ color: lc.accent, fontWeight: '700' }}>
        {trackLabel(track)}
      </Text>
    </View>
  );
}

/**
 * "You" marker on the active learner's row. It hugs its text (never stretches across the row). Kids pass the row's
 * candy family so the pill matches the tile (fill + onFill, a contrast-tested pair); teens and adults use primary.
 */
export function YouPill({ candy, accent }: { candy?: CandyColor; accent?: string }) {
  const theme = useTheme();
  const c = leagueCopyFor(theme.isKids);
  // On a tinted pro row (`accent` given) the pill is the plain surface with the learner's accent ink.
  const bg = candy ? candy.fill : accent ? theme.colors.surface : theme.colors.primaryContainer;
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, minHeight: 22, justifyContent: 'center', borderRadius: 999, backgroundColor: bg }}>
      <Text variant="caption" color={candy ? candy.onFill : accent ?? 'onPrimaryContainer'} style={{ fontWeight: '700' }}>
        {c.you}
      </Text>
    </View>
  );
}

/** One full row on the league page: place, face, name (up to two lines), track, XP and active days. */
function BoardRow({ row, index }: { row: LeagueRow; index: number }) {
  const theme = useTheme();
  const kids = theme.isKids;
  const c = leagueCopyFor(kids);
  const lc = learnerColors[row.track][theme.scheme];
  const label = leagueRowLabel(row, kids, trackLabel(row.track));
  const emoji = avatarEmoji(row.avatar);
  if (kids) {
    const candy = candyAt(index, theme.scheme);
    return (
      <View
        accessible
        accessibilityLabel={label}
        testID={`league-row-${row.name}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.lg, borderWidth: row.isActive ? 3 : 2, borderBottomWidth: 6, borderColor: row.isActive ? lc.accent : candy.edge, backgroundColor: candy.container }}
      >
        <PlaceBadge row={row} size={48} />
        <Avatar name={row.name} emoji={emoji} size={44} tint={TRACK_TINT[row.track]} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="label" color={candy.onContainer} numberOfLines={2}>
            {row.name}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            {row.isActive ? <YouPill candy={candy} /> : null}
            <TrackPill track={row.track} />
          </View>
          <Text variant="caption" color={candy.onContainer} style={{ fontWeight: '700' }}>
            {`${c.points(row.xp)}  ·  ${c.activeDays(row.activeDays)}`}
          </Text>
        </View>
      </View>
    );
  }
  // Teens and adults: each row is tinted in the learner's own track colour (as on the learners page); yours is outlined.
  return (
    <View
      accessible
      accessibilityLabel={label}
      testID={`league-row-${row.name}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.lg, backgroundColor: lc.container, borderWidth: row.isActive ? 2 : 0, borderColor: lc.accent }}
    >
      <PlaceBadge row={row} size={36} onTint />
      <Avatar name={row.name} emoji={emoji} size={40} tint={TRACK_TINT[row.track]} style={{ borderWidth: 2, borderColor: theme.colors.surface }} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text variant="title" numberOfLines={2}>
          {row.name}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          {row.isActive ? <YouPill accent={lc.accent} /> : null}
          <TrackPill track={row.track} onTint />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: theme.spacing.md, rowGap: 2 }}>
          <Text variant="statSm">{c.points(row.xp)}</Text>
          <Text variant="caption" color={lc.accent}>
            {c.activeDays(row.activeDays)}
          </Text>
        </View>
      </View>
    </View>
  );
}

/** A translucent pill on the family gradient; its text wraps instead of being cut off. */
function HeroPill({ icon, label, ink, glass, border }: { icon: 'trophy' | 'calendar' | 'medal'; label: string; ink: string; glass: string; border: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', maxWidth: '100%', gap: 6, paddingHorizontal: 10, paddingVertical: 4, minHeight: 28, borderRadius: 14, backgroundColor: glass, borderWidth: 1, borderColor: border }}>
      <Icon name={icon} size={14} color={ink} />
      <Text variant="caption" style={{ color: ink, fontWeight: '700', flexShrink: 1 }}>
        {label}
      </Text>
    </View>
  );
}

export interface LeagueBoardViewProps {
  board: LeagueBoard;
  lastWeekWinners: LeagueRow[];
  weeksWon: number;
  players: number;
  takingPart: boolean;
  /** Teens and adults: turn the league back on (kids have no button: it is a grown-up setting). */
  onJoin?: () => void;
  onAddMember: () => void;
}

/** The league page body: family gradient header, then the board (or why there is none). Presentational. */
export function LeagueBoardView({ board, lastWeekWinners, weeksWon, players, takingPart, onJoin, onAddMember }: LeagueBoardViewProps) {
  const theme = useTheme();
  const kids = theme.isKids;
  const c = leagueCopyFor(kids);
  const h = familyHero[theme.scheme];
  const lastWeek = lastWeekLine(lastWeekWinners, kids, players >= 2);
  const faces = board.rows.slice(0, 4);
  const enough = players >= 2;
  return (
    <View style={{ gap: theme.layout.cardGap }}>
      <View style={{ borderRadius: theme.radius.xl, overflow: 'hidden', ...theme.elevation.e3 }}>
        <GradientPanel stops={h.stops} style={{ alignItems: 'stretch', justifyContent: 'flex-start', padding: 20, gap: theme.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ flex: 1, gap: theme.spacing.xxs }}>
              <Text variant="h1" accessibilityRole="header" style={{ color: h.on }}>
                {c.title}
              </Text>
              <Text variant="body" style={{ color: h.onMuted }}>
                {c.subtitle}
              </Text>
            </View>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: h.glass, borderWidth: 1, borderColor: h.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="trophy" size={28} color={theme.colors.star} />
            </View>
          </View>
          {faces.length ? (
            <View style={{ flexDirection: 'row' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {faces.map((r, i) => (
                <View key={r.profileId} style={{ marginLeft: i === 0 ? 0 : -12 }}>
                  <RingedAvatar name={r.name} emoji={avatarEmoji(r.avatar)} track={r.track} size={36} />
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ gap: theme.spacing.xs }}>
            <HeroPill icon="calendar" label={`${c.board}: ${c.daysLeft(board.daysLeft)}`} ink={h.on} glass={h.glass} border={h.glassBorder} />
            {enough && lastWeek ? <HeroPill icon="trophy" label={lastWeek} ink={h.on} glass={h.glass} border={h.glassBorder} /> : null}
            {takingPart ? <HeroPill icon="medal" label={c.weeksWon(weeksWon)} ink={h.on} glass={h.glass} border={h.glassBorder} /> : null}
          </View>
        </GradientPanel>
      </View>

      {!takingPart ? <Banner tone="info" title={c.notTakingPart} message={c.notTakingPartBody} actionLabel={onJoin && !kids ? c.join : undefined} onAction={onJoin && !kids ? onJoin : undefined} /> : null}

      {!enough ? (
        <Card variant="filled">
          <EmptyState icon="users" title={c.needTwo} message={c.needTwoBody} actionLabel={c.addMember} onAction={onAddMember} />
        </Card>
      ) : kids ? (
        <View style={{ gap: theme.spacing.sm }} testID="league-board">
          {board.rows.map((r, i) => (
            <BoardRow key={r.profileId} row={r} index={i} />
          ))}
        </View>
      ) : (
        <View style={{ gap: theme.spacing.sm }} testID="league-board">
          {board.rows.map((r, i) => (
            <BoardRow key={r.profileId} row={r} index={i} />
          ))}
        </View>
      )}

      {enough ? (
        <Text variant={kids ? 'body' : 'bodySm'} color="textMuted">
          {c.howItWorks}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * Opens the learners page to add someone. A child passes the grown-up check first (as in the quick switcher).
 */
export function useAddFamilyMember(): { open: () => void; ui: React.ReactNode } {
  const theme = useTheme();
  const router = useRouter();
  const active = useActiveProfile();
  const [gate, setGate] = useState(false);
  const c = leagueCopyFor(theme.isKids);
  const go = () => {
    revokeParentAccess();
    markPickerHandled();
    router.push('/profiles');
  };
  const open = () => (quickSwitchNeedsGate(active?.track, 'all') ? setGate(true) : go());
  const ui = (
    <ParentGateModal
      visible={gate}
      reason={c.gateReason}
      onCancel={() => setGate(false)}
      onPass={() => {
        setGate(false);
        go();
      }}
    />
  );
  return { open, ui };
}

/** /league: this week's family league (teens and adults) or family cup (kids). */
export function LeagueScreen() {
  const theme = useTheme();
  const router = useRouter();
  const league = useFamilyLeague();
  const add = useAddFamilyMember();
  const c = leagueCopyFor(theme.isKids);
  return (
    <Screen appBar={<AppBar title={c.title} onBack={() => (router.canGoBack() ? router.back() : router.replace(theme.isKids ? '/kids' : '/learn'))} />} gap={theme.layout.cardGap}>
      <LeagueBoardView
        board={league.board}
        lastWeekWinners={league.lastWeekWinners}
        weeksWon={league.weeksWon}
        players={league.players}
        takingPart={league.takingPart}
        onJoin={() => league.setTakingPart(true)}
        onAddMember={add.open}
      />
      {add.ui}
    </Screen>
  );
}
