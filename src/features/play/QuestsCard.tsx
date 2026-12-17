import React, { useState } from 'react';
import { View } from 'react-native';
import { Card, IconBadge, ProgressBar, Text, toneColors } from '@/components';
import { useTheme } from '@/design/theme';
import { candyAt } from '@/design/tokens';
import { Icon } from '@/icons/Icon';
import type { ChestReward, ChestState, QuestRow } from '@/core/play/quests';
import { useDailyQuests } from '@/state/hooks';
import { CandyBubble } from '@/features/kids/parts';
import { ChestButton, ChestRewardSheet } from './ChestButton';
import { playCopyFor } from './copy';
import { QUEST_ICON, QUEST_TONE, questRowLabel } from './logic';

export interface QuestsViewProps {
  rows: QuestRow[];
  doneCount: number;
  chest: ChestState;
  reward: ChestReward;
  onOpenChest: () => void;
}

/** Teen and adult: a "Daily quests" card with one row per quest and the chest at the bottom. */
function ProQuests({ rows, doneCount, chest, reward, onOpenChest }: QuestsViewProps) {
  const theme = useTheme();
  const c = playCopyFor(false);
  return (
    <Card style={{ gap: theme.spacing.sm }} testID="quests-card">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.sm }}>
        <IconBadge icon="flag" tone={doneCount === rows.length ? 'success' : 'primary'} size={28} />
        <Text variant="overline" color="textMuted" accessibilityRole="header" style={{ flexGrow: 1 }}>
          {c.questsTitle}
        </Text>
        <Text variant="caption" color="textMuted">
          {c.questsCount(doneCount, rows.length)}
        </Text>
      </View>
      {rows.map((q) => {
        const tone = q.done ? 'success' : QUEST_TONE[q.kind];
        const pair = toneColors(theme, tone);
        return (
          <View
            key={q.kind}
            accessible
            accessibilityLabel={questRowLabel(q.kind, q.target, q.value, q.done, false)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.sm, paddingRight: theme.spacing.md, borderRadius: theme.radius.md, backgroundColor: pair.bg }}
            testID={`quest-${q.kind}`}
          >
            <IconBadge icon={q.done ? 'check' : QUEST_ICON[q.kind]} tone={tone} size={36} onTint />
            <View style={{ flex: 1, gap: theme.spacing.xs }}>
              <Text variant="label">{c.quest(q.kind, q.target)}</Text>
              <ProgressBar value={q.target ? q.value / q.target : 0} height={6} color={pair.fg} trackColor={theme.colors.surface} />
            </View>
            {q.done ? <Icon name="check-circle" size={22} color={pair.fg} /> : <Text variant="statSm" color={pair.fg}>{`${q.value}/${q.target}`}</Text>}
          </View>
        );
      })}
      <ChestButton state={chest} reward={reward} onOpen={onOpenChest} />
    </Card>
  );
}

/** Kids: a "Today's quests" section of candy tiles with big ticks, and the treasure chest. */
function KidsQuests({ rows, doneCount, chest, reward, onOpenChest }: QuestsViewProps) {
  const theme = useTheme();
  const c = playCopyFor(true);
  const teal = theme.candy.teal;
  return (
    <View style={{ gap: theme.spacing.sm }} testID="quests-card">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <CandyBubble candy={teal} size={40}>
          <Icon name="flag" size={22} color={teal.onContainer} />
        </CandyBubble>
        <Text variant="h3" accessibilityRole="header" style={{ flex: 1 }}>
          {c.questsTitle}
        </Text>
        <Text variant="label" color={teal.onContainer} accessibilityLabel={`${doneCount} of ${rows.length} done`}>
          {c.questsCount(doneCount, rows.length)}
        </Text>
      </View>
      {rows.map((q, i) => {
        const candy = candyAt(i + 1, theme.scheme);
        return (
          <View
            key={q.kind}
            accessible
            accessibilityLabel={questRowLabel(q.kind, q.target, q.value, q.done, true)}
            testID={`quest-${q.kind}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.lg, borderWidth: 2, borderBottomWidth: 5, borderColor: candy.edge, backgroundColor: candy.container }}
          >
            <CandyBubble candy={candy} size={48}>
              <Icon name={QUEST_ICON[q.kind]} size={26} color={candy.onContainer} />
            </CandyBubble>
            <View style={{ flex: 1, gap: theme.spacing.xs }}>
              <Text variant="label" color={candy.onContainer}>
                {c.quest(q.kind, q.target)}
              </Text>
              <ProgressBar value={q.target ? q.value / q.target : 0} height={10} color={candy.fill} trackColor={theme.colors.surface} />
            </View>
            {q.done ? (
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.success, borderWidth: 3, borderColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="check" size={28} color={theme.colors.onSuccess} />
              </View>
            ) : (
              <Text variant="label" color={candy.onContainer}>{`${q.value}/${q.target}`}</Text>
            )}
          </View>
        );
      })}
      <ChestButton state={chest} reward={reward} onOpen={onOpenChest} />
    </View>
  );
}

/** The quests list in the track's look (kids tiles or the teen/adult card). Presentational, for the gallery too. */
export function QuestsView(props: QuestsViewProps) {
  const theme = useTheme();
  return theme.isKids ? <KidsQuests {...props} /> : <ProQuests {...props} />;
}

/** Today's quests for the active learner, with the chest and its reward sheet. */
export function QuestsCard() {
  const { rows, doneCount, chest, reward, claim } = useDailyQuests();
  const [opened, setOpened] = useState<ChestReward | null>(null);
  if (rows.length === 0) return null;
  return (
    <>
      <QuestsView
        rows={rows}
        doneCount={doneCount}
        chest={chest}
        reward={reward}
        onOpenChest={() => {
          const got = claim();
          if (got) setOpened(got);
        }}
      />
      <ChestRewardSheet reward={opened} onClose={() => setOpened(null)} />
    </>
  );
}
