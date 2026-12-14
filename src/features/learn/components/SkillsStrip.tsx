import React from 'react';
import { ScrollView, View } from 'react-native';
import { BAND_LABEL, type SkillChip } from '../logic/mastery';
import { IconBadge, PressableScale, ProgressBar, Text, useTheme } from './ui';

/** Horizontal strip of skills with mastery %. Bleeds to the screen edges; first tile lines up with the gutter. */
export function SkillsStrip({ chips, onPress }: { chips: SkillChip[]; onPress?: (skill: SkillChip['skill']) => void }) {
  const theme = useTheme();
  const g = theme.layout.gutter;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -g }} contentContainerStyle={{ paddingHorizontal: g, gap: theme.spacing.md, paddingVertical: 2 }}>
      {chips.map((c) => (
        <PressableScale
          key={c.skill}
          accessibilityRole="button"
          accessibilityLabel={`${c.label}, ${c.pct} percent, ${BAND_LABEL[c.band]}`}
          disabled={!onPress}
          onPress={() => onPress?.(c.skill)}
          style={{ width: 128, minHeight: 116, padding: theme.spacing.md, gap: theme.spacing.sm, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, ...theme.elevation.e1 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <IconBadge icon={c.icon} tone={c.skill} size={36} />
            <Text variant="statSm">{`${c.pct}%`}</Text>
          </View>
          <View>
            <Text variant="label" numberOfLines={1}>
              {c.label}
            </Text>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {BAND_LABEL[c.band]}
            </Text>
          </View>
          <ProgressBar value={c.pct / 100} height={6} color={theme.skills[c.skill].fg} />
        </PressableScale>
      ))}
    </ScrollView>
  );
}
