import React from 'react';
import { ScrollView, View } from 'react-native';
import { BAND_LABEL, type SkillChip } from '../logic/mastery';
import { Icon, PressableScale, ProgressBar, Text, useTheme } from './ui';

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
          style={{ width: 116, minHeight: 96, padding: theme.spacing.md, gap: theme.spacing.sm, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: theme.colors.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={c.icon} size={18} color="onPrimaryContainer" />
            </View>
            <Text variant="statSm">{`${c.pct}%`}</Text>
          </View>
          <Text variant="label" numberOfLines={1}>
            {c.label}
          </Text>
          <ProgressBar value={c.pct / 100} height={6} />
        </PressableScale>
      ))}
    </ScrollView>
  );
}
