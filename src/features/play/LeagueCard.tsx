import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Button, Card, IconBadge, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { candyAt, learnerColors } from '@/design/tokens';
import { Icon } from '@/icons/Icon';
import type { LeagueBoard, LeagueRow } from '@/core/play/league';
import { useFamilyLeague } from '@/state/hooks';
import { CandyBubble } from '@/features/kids/parts';
import { TRACK_TINT } from '@/features/profiles/parts';
import { avatarEmoji, trackLabel } from '@/features/profiles/logic/learners';
import { leagueCopyFor } from './copy';
import { lastWeekLine, leagueCardMode, leagueCardRows, leagueFootLine, leagueRowLabel } from './logic';
import { PlaceBadge, YouPill, useAddFamilyMember } from './LeagueScreen';

/** One compact row on the card: place, face, name (up to two lines) and XP. */
function MiniRow({ row, index }: { row: LeagueRow; index: number }) {
  const theme = useTheme();
  const kids = theme.isKids;
  const c = leagueCopyFor(kids);
  const candy = candyAt(index, theme.scheme);
  const lc = learnerColors[row.track][theme.scheme];
  const ink = kids ? candy.onContainer : theme.colors.text;
  return (
    <View
      accessible
      accessibilityLabel={leagueRowLabel(row, kids, trackLabel(row.track))}
      testID={`league-card-row-${row.name}`}
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
        kids
          ? { padding: theme.spacing.sm, borderRadius: theme.radius.lg, borderWidth: 2, borderBottomWidth: 4, borderColor: candy.edge, backgroundColor: candy.container }
          : { padding: theme.spacing.sm, borderRadius: theme.radius.md, backgroundColor: lc.container, borderWidth: row.isActive ? 2 : 0, borderColor: lc.accent },
      ]}
    >
      <PlaceBadge row={row} size={kids ? 40 : 30} onTint={!kids} />
      <Avatar name={row.name} emoji={avatarEmoji(row.avatar)} size={kids ? 40 : 32} tint={TRACK_TINT[row.track]} style={kids ? undefined : { borderWidth: 2, borderColor: theme.colors.surface }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="label" color={ink} numberOfLines={2}>
          {row.name}
        </Text>
        {row.isActive ? <YouPill candy={kids ? candy : undefined} accent={kids ? undefined : lc.accent} /> : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text variant="statSm" color={ink}>
          {row.xp}
        </Text>
        <Text variant="caption" color={kids ? ink : lc.accent}>
          {c.unit}
        </Text>
      </View>
    </View>
  );
}

export interface LeagueCardViewProps {
  board: LeagueBoard;
  lastWeekWinners: LeagueRow[];
  players: number;
  takingPart: boolean;
  onSeeAll: () => void;
  onAddMember: () => void;
}

/**
 * "Family league" card (teens and adults, Profile tab) or "Family cup" card (kids, Prizes): the top three, your rank
 * and days left. With fewer than two learners taking part it asks to add a family member. Presentational.
 */
export function LeagueCardView({ board, lastWeekWinners, players, takingPart, onSeeAll, onAddMember }: LeagueCardViewProps) {
  const theme = useTheme();
  const kids = theme.isKids;
  const c = leagueCopyFor(kids);
  const mode = leagueCardMode(players, takingPart);
  if (mode === 'hidden') return null;
  const sun = theme.candy.sun;

  const header = kids ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
      <CandyBubble candy={sun} size={40}>
        <Icon name="trophy" size={22} color={sun.onContainer} />
      </CandyBubble>
      <Text variant="h3" accessibilityRole="header" style={{ flex: 1 }}>
        {c.title}
      </Text>
      {mode === 'board' ? (
        <Text variant="label" color={sun.onContainer}>
          {c.daysLeft(board.daysLeft)}
        </Text>
      ) : null}
    </View>
  ) : (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm }}>
      <IconBadge icon="trophy" tone="warning" size={28} onTint />
      <Text variant="overline" color="textMuted" accessibilityRole="header" style={{ flexGrow: 1 }}>
        {c.title}
      </Text>
      {mode === 'board' ? (
        <Text variant="caption" color="textMuted">
          {c.daysLeft(board.daysLeft)}
        </Text>
      ) : null}
    </View>
  );

  if (mode === 'need_two') {
    const body = (
      <>
        {header}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          {kids ? null : <IconBadge icon="users" tone="warning" size={40} onTint />}
          <View style={{ flex: 1, gap: theme.spacing.xxs }}>
            <Text variant={kids ? 'label' : 'title'}>{c.needTwo}</Text>
            <Text variant="bodySm" color="textMuted">
              {c.needTwoBody}
            </Text>
          </View>
        </View>
        <Button label={c.addMember} variant="tonal" icon="plus" size={kids ? 'md' : 'sm'} fullWidth={kids} onPress={onAddMember} testID="league-add-member" />
      </>
    );
    return kids ? (
      <View style={{ gap: theme.spacing.sm }} testID="league-card">
        {body}
      </View>
    ) : (
      <Card tint="warning" style={{ gap: theme.spacing.md }} testID="league-card">
        {body}
      </Card>
    );
  }

  const { top, me } = leagueCardRows(board);
  const mine = board.rows.find((r) => r.isActive);
  const lastWeek = lastWeekLine(lastWeekWinners, kids);
  const footLine = leagueFootLine([mine ? c.yourRank(mine.rank, board.rows.length) : undefined, lastWeek]);
  const rows = (
    <View style={{ gap: theme.spacing.sm }}>
      {top.map((r, i) => (
        <MiniRow key={r.profileId} row={r} index={i} />
      ))}
      {me ? (
        <>
          <MiniRow row={me} index={board.rows.indexOf(me)} />
        </>
      ) : null}
    </View>
  );
  const body = (
    <>
      {header}
      {rows}
      {footLine ? (
        <Text variant={kids ? 'bodySm' : 'caption'} color="textMuted">
          {footLine}
        </Text>
      ) : null}
      <Button label={c.seeAll} variant="tonal" iconRight="chevron" size={kids ? 'md' : 'sm'} fullWidth={kids} onPress={onSeeAll} testID="league-see-all" />
    </>
  );
  return kids ? (
    <View style={{ gap: theme.spacing.sm }} testID="league-card">
      {body}
    </View>
  ) : (
    <Card tint="warning" style={{ gap: theme.spacing.md }} testID="league-card">
      {body}
    </Card>
  );
}

/** The league card for the active learner: opens /league, or the learners page to add someone. */
export function LeagueCard() {
  const router = useRouter();
  const league = useFamilyLeague();
  const add = useAddFamilyMember();
  return (
    <>
      <LeagueCardView board={league.board} lastWeekWinners={league.lastWeekWinners} players={league.players} takingPart={league.takingPart} onSeeAll={() => router.push('/league')} onAddMember={add.open} />
      {add.ui}
    </>
  );
}
