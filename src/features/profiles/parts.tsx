import React, { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Avatar, Button, Card, ProgressBar, Text } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { familyHero, heroGradients, learnerColors, neutral, type PictureTint, type Track } from '@/design/tokens';
import type { LearnerSummary } from './logic/learners';

/** Avatar tint behind each track's emoji or initials. */
export const TRACK_TINT: Readonly<Record<Track, PictureTint>> = { kids: 'sun', teen: 'teal', adult: 'violet' };

/** A diagonal three-stop gradient behind its children, with one soft light bloom. Children are centred. */
export function GradientPanel({ stops, style, children, bloom = true }: { stops: readonly [string, string, string]; style?: StyleProp<ViewStyle>; children?: React.ReactNode; bloom?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [a, b, c] = stops;
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: b, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
        <Defs>
          <LinearGradient id={`p${id}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={a} />
            <Stop offset="0.55" stopColor={b} />
            <Stop offset="1" stopColor={c} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#p${id})`} />
        {bloom ? <Circle cx="88%" cy="10%" r="46" fill="#FFFFFF" opacity={0.12} /> : null}
        {bloom ? <Circle cx="8%" cy="96%" r="30" fill="#FFFFFF" opacity={0.08} /> : null}
      </Svg>
      {children}
    </View>
  );
}

/** Avatar with a white ring, for use on a gradient. */
export function RingedAvatar({ name, emoji, track, size }: { name: string; emoji?: string; track: Track; size: number }) {
  const ring = Math.max(2, Math.round(size / 20));
  return (
    <View style={{ width: size + ring * 2, height: size + ring * 2, borderRadius: size / 2 + ring, backgroundColor: neutral[0], alignItems: 'center', justifyContent: 'center' }}>
      <Avatar name={name} emoji={emoji} size={size} tint={TRACK_TINT[track]} />
    </View>
  );
}

/** Small translucent pill on a gradient. */
function GlassPill({ icon, label, ink, glass, border }: { icon?: IconName; label: string; ink: string; glass: string; border: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, paddingHorizontal: 10, minHeight: 26, borderRadius: 999, backgroundColor: glass, borderWidth: 1, borderColor: border }}>
      {icon ? <Icon name={icon} size={14} color={ink} /> : null}
      <Text variant="caption" style={{ color: ink, fontWeight: '700' }}>
        {label}
      </Text>
    </View>
  );
}

/** Soft tinted stat chip on the card body. */
function StatChip({ icon, iconColor, label, bg, ink }: { icon: IconName; iconColor: string; label: string; bg: string; ink: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 30, borderRadius: 999, backgroundColor: bg }}>
      <Icon name={icon} size={16} color={iconColor} />
      <Text variant="caption" style={{ color: ink, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
}

/** Gradient header for "Who's learning?": title, a line under it, and the learners' faces. */
export function FamilyHeader({ title, subtitle, learners }: { title: string; subtitle: string; learners: readonly LearnerSummary[] }) {
  const theme = useTheme();
  const h = familyHero[theme.scheme];
  const faces = learners.slice(0, 4);
  return (
    <View style={{ borderRadius: theme.radius.xl, overflow: 'hidden', ...theme.elevation.e3 }}>
      <GradientPanel stops={h.stops} style={{ alignItems: 'stretch', justifyContent: 'flex-start', padding: 20, gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <View style={{ flex: 1, gap: theme.spacing.xxs }}>
            <Text variant="h1" accessibilityRole="header" style={{ color: h.on }}>
              {title}
            </Text>
            <Text variant="body" style={{ color: h.onMuted }}>
              {subtitle}
            </Text>
          </View>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: h.glass, borderWidth: 1, borderColor: h.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="users" size={28} color={h.on} />
          </View>
        </View>
        {faces.length ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <View style={{ flexDirection: 'row' }}>
              {faces.map((l, i) => (
                <View key={l.id} style={{ marginLeft: i === 0 ? 0 : -12 }}>
                  <RingedAvatar name={l.name} emoji={l.emoji} track={l.track} size={36} />
                </View>
              ))}
            </View>
            <GlassPill label={learners.length === 1 ? '1 learner on this phone' : `${learners.length} learners on this phone`} ink={h.on} glass={h.glass} border={h.glassBorder} />
          </View>
        ) : null}
      </GradientPanel>
    </View>
  );
}

export interface LearnerCardProps {
  learner: LearnerSummary;
  manage: boolean;
  onChoose: () => void;
  onRename: () => void;
  onRemove: () => void;
}

/** One learner: a header in their track's colours, then their level progress, streak and lessons. */
export function LearnerCard({ learner: l, manage, onChoose, onRename, onRemove }: LearnerCardProps) {
  const theme = useTheme();
  const { colors } = theme;
  const hero = heroGradients[l.track][theme.scheme];
  const lc = learnerColors[l.track][theme.scheme];
  const ratio = l.levelTotal > 0 ? l.levelDone / l.levelTotal : 0;
  return (
    <Card
      variant="elevated"
      padding="none"
      onPress={manage ? undefined : onChoose}
      accessibilityLabel={manage ? undefined : l.spoken}
      accessibilityHint={manage ? undefined : 'Switch to this learner'}
      testID={`profile-card-${l.name}`}
      style={{ overflow: 'hidden', borderWidth: l.active ? 3 : 1, borderColor: l.active ? lc.accent : colors.border, borderRadius: theme.radius.xl }}
    >
      <GradientPanel stops={hero.stops} style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: theme.spacing.base, paddingHorizontal: theme.spacing.base, paddingVertical: theme.spacing.md }}>
        <RingedAvatar name={l.name} emoji={l.emoji} track={l.track} size={56} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="h3" numberOfLines={2} style={{ color: hero.on }}>
            {l.name}
          </Text>
          <GlassPill label={l.trackLabel} ink={hero.on} glass={hero.glass} border={hero.glassBorder} />
        </View>
        {l.active ? (
          <GlassPill icon="check" label="Current" ink={hero.on} glass={hero.glass} border={hero.glassBorder} />
        ) : manage ? null : (
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: hero.glass, borderWidth: 1, borderColor: hero.glassBorder, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chevron" size={22} color={hero.on} />
          </View>
        )}
      </GradientPanel>

      <View style={{ padding: theme.spacing.base, gap: theme.spacing.md }}>
        <View style={{ gap: theme.spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm }}>
            <Text variant="title" numberOfLines={1} style={{ flex: 1 }}>
              {l.level}
            </Text>
            {l.levelTotal > 0 ? (
              <Text variant="caption" style={{ color: lc.accent, fontWeight: '700' }}>
                {`${l.levelDone} of ${l.levelTotal}`}
              </Text>
            ) : null}
          </View>
          <ProgressBar value={ratio} color={lc.accent} trackColor={lc.container} height={10} label={`${l.name}'s level progress`} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
          <StatChip icon="flame" iconColor={colors.streak} label={l.streakLabel} bg={colors.surfaceAlt} ink={colors.text} />
          <StatChip icon="check" iconColor={lc.accent} label={l.lessonsLabel} bg={colors.surfaceAlt} ink={colors.text} />
        </View>
        {manage ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
            <Button label="Rename" variant="tonal" size="sm" icon="edit" onPress={onRename} testID={`rename-${l.name}`} />
            <Button label="Remove" variant="danger" size="sm" icon="trash" onPress={onRemove} testID={`remove-${l.name}`} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

/** Dashed "Add learner" card with a gradient plus and the three tracks' pictures. */
export function AddLearnerCard({ onPress, glyphs }: { onPress: () => void; glyphs: ReadonlyArray<{ track: Track; glyph: string }> }) {
  const theme = useTheme();
  const { colors } = theme;
  const h = familyHero[theme.scheme];
  return (
    <Card
      variant="outlined"
      padding="md"
      onPress={onPress}
      accessibilityLabel="Add learner"
      testID="profiles-add"
      style={{ minHeight: 88, justifyContent: 'center', borderStyle: 'dashed', borderWidth: 2, borderColor: colors.borderStrong, borderRadius: theme.radius.xl }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.base }}>
        <GradientPanel stops={h.stops} bloom={false} style={{ width: 60, height: 60, borderRadius: 30 }}>
          <Icon name="plus" size={30} color={h.on} />
        </GradientPanel>
        <View style={{ flex: 1, gap: theme.spacing.xxs }}>
          <Text variant="h3">Add learner</Text>
          <Text variant="bodySm" color="textMuted">
            Kids, young learner or adult
          </Text>
        </View>
        <View style={{ flexDirection: 'row' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {glyphs.map((g, i) => (
            <View
              key={g.track}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                marginLeft: i === 0 ? 0 : -8,
                backgroundColor: learnerColors[g.track][theme.scheme].container,
                borderWidth: 2,
                borderColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text allowFontScaling={false} style={{ fontSize: 17, lineHeight: 22 }}>
                {g.glyph}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}
