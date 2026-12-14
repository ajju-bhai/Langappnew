import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../design/theme';
import { Icon } from '../icons/Icon';
import { Button } from './Button';
import { Card } from './Card';
import { Chip } from './Chip';
import { HeroSurface } from './HeroSurface';
import { ProgressBar } from './ProgressBar';
import { Text } from './Text';

export interface LevelHeaderProps {
  /** Level code, e.g. "B1" or "K2". */
  code: string;
  title: string;
  description?: string;
  /** "I can ..." statements. */
  canDo?: string[];
  /** 0..1 */
  progress?: number;
  comingSoon?: boolean;
  /** Shows a "Skip this level" action when set. */
  onSkip?: () => void;
  skipLabel?: string;
  comingSoonLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function LevelHeader({ code, title, description, canDo, progress, comingSoon, onSkip, skipLabel = 'Skip this level', comingSoonLabel = 'Coming soon', style }: LevelHeaderProps) {
  const theme = useTheme();
  const { colors } = theme;
  if (!theme.isKids && !comingSoon) {
    const h = theme.hero;
    return (
      <HeroSurface padding={theme.spacing.xl} style={style}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
          <View
            accessible={false}
            style={{ minWidth: 60, height: 60, paddingHorizontal: theme.spacing.sm, borderRadius: theme.radius.lg, backgroundColor: h.glass, borderWidth: 1, borderColor: h.glassBorder, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text variant="stat" color={h.on}>
              {code}
            </Text>
          </View>
          <View style={{ flex: 1, gap: theme.spacing.xxs }}>
            <Text variant="overline" color={h.onMuted}>
              {`Level ${code}`}
            </Text>
            <Text variant="h2" color={h.on} accessibilityRole="header">
              {title}
            </Text>
          </View>
        </View>
        {description ? (
          <Text variant="bodySm" color={h.onMuted} style={{ marginTop: theme.spacing.md }}>
            {description}
          </Text>
        ) : null}
        {typeof progress === 'number' ? (
          <View style={{ marginTop: theme.spacing.base, gap: theme.spacing.xs }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="caption" color={h.onMuted}>
                Level progress
              </Text>
              <Text variant="caption" color={h.on}>{`${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`}</Text>
            </View>
            <ProgressBar value={progress} height={8} color={h.on} trackColor={h.glass} label={`${title} progress`} />
          </View>
        ) : null}
        {canDo && canDo.length > 0 ? (
          <View style={{ marginTop: theme.spacing.lg, padding: theme.spacing.base, borderRadius: theme.radius.lg, backgroundColor: h.glass, borderWidth: 1, borderColor: h.glassBorder, gap: theme.spacing.sm }}>
            <Text variant="overline" color={h.onMuted}>
              By the end you can
            </Text>
            {canDo.map((c) => (
              <View key={c} style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
                <View style={{ marginTop: 2 }}>
                  <Icon name="check-circle" size={18} color={h.on} />
                </View>
                <Text variant="bodySm" color={h.on} style={{ flex: 1 }}>
                  {c}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        {onSkip ? <Button label={skipLabel} onPress={onSkip} variant="glass" size="sm" icon="skip" style={{ marginTop: theme.spacing.base }} /> : null}
      </HeroSurface>
    );
  }
  return (
    <Card variant="filled" tone={comingSoon ? 'default' : 'primary'} padding="lg" style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <View
          accessible={false}
          style={{ minWidth: 56, height: 56, paddingHorizontal: theme.spacing.sm, borderRadius: theme.radius.md, backgroundColor: comingSoon ? colors.disabledBg : colors.primary, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text variant="stat" color={comingSoon ? 'disabledText' : 'onPrimary'}>
            {code}
          </Text>
        </View>
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <Text variant="h2" accessibilityRole="header">
            {title}
          </Text>
          {description ? (
            <Text variant="bodySm" color="textMuted">
              {description}
            </Text>
          ) : null}
        </View>
        {comingSoon ? <Chip variant="status" label={comingSoonLabel} /> : null}
      </View>
      {typeof progress === 'number' && !comingSoon ? <ProgressBar value={progress} label={`${title} progress`} style={{ marginTop: theme.spacing.base }} /> : null}
      {canDo && canDo.length > 0 ? (
        <View style={{ marginTop: theme.spacing.base, gap: theme.spacing.sm }}>
          {canDo.map((c) => (
            <View key={c} style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
              <View style={{ marginTop: 2 }}>
                <Icon name="check-circle" size={18} color={colors.primaryText} />
              </View>
              <Text variant="bodySm" style={{ flex: 1 }}>
                {c}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {onSkip && !comingSoon ? <Button label={skipLabel} onPress={onSkip} variant="secondary" size="sm" icon="skip" style={{ marginTop: theme.spacing.base }} /> : null}
    </Card>
  );
}
