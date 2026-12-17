import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { AppBar, Banner, Button, Card, Chip, HeroPill, HeroSurface, ProgressRing, Screen, Text, toneColors, type IconBadgeTone } from '@/components';
import { Icon, type IconName } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { Confetti } from './Confetti';
import { useHaptics } from './feedback';
import { copy } from './copy';
import { toPercent } from './logic/flow';
import { PictureById } from './pictures';

export interface ResultAction {
  label: string;
  onPress: () => void;
}

export interface ResultsViewProps {
  title?: string;
  /** 0..1 */
  accuracy: number;
  stars: number;
  /** Omit for test-outs. */
  xp?: number;
  correct: number;
  total: number;
  mistakes: Array<{ id: string; prompt: string; answer: string }>;
  streak?: number;
  sticker?: { label: string; imageId: string };
  /** Pass / fail banner (test-out). */
  banner?: { tone: 'success' | 'warning'; title: string; message: string };
  /** Names of units that were marked as done. */
  unlocked?: string[];
  celebrate?: boolean;
  /** Replaces the ring's percent and "3/4" (e.g. Quick match: matches, and the ring fill). */
  score?: { ring: number; big: string; small: string; label: string };
  /** Replaces the kids cheer line under the stars (e.g. "You matched 14!"). */
  cheer?: string;
  /** Extra status chips after XP and streak (e.g. best combo). */
  chips?: Array<{ icon: IconName; label: string; tone: 'primary' | 'success' | 'warning' | 'info' }>;
  /** Hide the "Mistakes to review" section (rounds without questions). */
  showMistakes?: boolean;
  primary: ResultAction;
  secondary?: ResultAction;
}

/** Sun rays behind the results ring (kids). */
export function Sunburst({ size, color }: { size: number; color: string }) {
  const c = size / 2;
  const rays = 14;
  const d = Array.from({ length: rays }, (_, i) => {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / rays / 2;
    const p = (a: number, r: number) => `${(c + Math.cos(a) * r).toFixed(1)} ${(c + Math.sin(a) * r).toFixed(1)}`;
    return `M ${c} ${c} L ${p(a0, c)} L ${p(a1, c)} Z`;
  }).join(' ');
  return (
    <Svg width={size} height={size} pointerEvents="none" style={{ position: 'absolute' }}>
      <Path d={d} fill={color} />
    </Svg>
  );
}

/** Teen and adult words to review cycle these skill tints. */
const MISTAKE_TINTS: readonly IconBadgeTone[] = ['vocabulary', 'grammar', 'listening', 'speaking'];

/** A pill on the hero: glass fill, hero ink. */
function HeroChip({ icon, label }: { icon: IconName; label: string }) {
  const theme = useTheme();
  return (
    <HeroPill>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={16} color={theme.hero.on} />
        <Text variant="label" color={theme.hero.on}>
          {label}
        </Text>
      </View>
    </HeroPill>
  );
}

/** Accuracy ring, stars, XP and the mistakes to review. Shared by lessons and test-outs. */
export function ResultsView({ title, accuracy, stars, xp, correct, total, mistakes, streak, sticker, banner, unlocked, celebrate = true, score, cheer, chips, showMistakes = true, primary, secondary }: ResultsViewProps) {
  const theme = useTheme();
  const kids = theme.isKids;
  const h = useHaptics();
  const pct = toPercent(accuracy);
  const good = (score ? score.ring : accuracy) >= 0.7;
  useEffect(() => {
    if (stars > 0 || banner?.tone === 'success') h.success();
    else h.warning();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Screen
      appBar={<AppBar title={title ?? (kids ? copy.results.titleKids : copy.results.title)} />}
      footer={
        <View style={{ gap: theme.spacing.sm }}>
          <Button label={primary.label} onPress={primary.onPress} size={kids ? 'lg' : 'md'} fullWidth />
          {secondary ? <Button label={secondary.label} onPress={secondary.onPress} variant="ghost" fullWidth /> : null}
        </View>
      }
      gap={theme.spacing.xl}
    >
      {celebrate && (stars > 0 || banner?.tone === 'success') ? <Confetti /> : null}
      {banner ? <Banner tone={banner.tone} title={banner.title} message={banner.message} /> : null}

      {kids ? null : (
        // Teens and adults: the outcome sits on a hero card in the track or language colours.
        <HeroSurface radius={theme.radius.xl} padding={theme.spacing.lg} testID="results-hero">
          <View style={{ alignItems: 'center', gap: theme.spacing.md }}>
            <View style={{ borderRadius: 999, padding: theme.spacing.xs, backgroundColor: theme.colors.surface }}>
              <ProgressRing value={score ? score.ring : accuracy} size={136} tone={good ? 'success' : 'warning'} label={score ? score.label : copy.results.accuracy(pct)}>
                <View style={{ alignItems: 'center' }}>
                  <Text variant="statLg">{score ? score.big : `${pct}%`}</Text>
                  <Text variant="caption" color="textMuted">{score ? score.small : `${correct}/${total}`}</Text>
                </View>
              </ProgressRing>
            </View>
            <View style={{ flexDirection: 'row', gap: theme.spacing.xs }} accessible accessibilityLabel={copy.results.stars(stars)}>
              {[1, 2, 3].map((n) => (
                <Animated.View key={n} entering={ZoomIn.delay(200 + n * 160).springify()}>
                  <Icon name={n <= stars ? 'star' : 'star-outline'} size={40} color={n <= stars ? 'star' : theme.hero.onMuted} />
                </Animated.View>
              ))}
            </View>
            <Animated.View entering={FadeInUp.delay(700)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: theme.spacing.sm }}>
              {xp !== undefined ? <HeroChip icon="sparkles" label={copy.results.xp(xp)} /> : null}
              {streak && streak > 0 ? <HeroChip icon="flame" label={`${streak}`} /> : null}
              {(chips ?? []).map((c) => (
                <HeroChip key={c.label} icon={c.icon} label={c.label} />
              ))}
            </Animated.View>
            {cheer ? (
              <Text variant="h3" align="center" color={theme.hero.on}>
                {cheer}
              </Text>
            ) : null}
          </View>
        </HeroSurface>
      )}
      {kids ? (
      <View style={{ alignItems: 'center', gap: theme.spacing.base }}>
          <View style={{ alignItems: 'center', justifyContent: 'center', width: kids ? 260 : undefined, height: kids ? 220 : undefined }}>
            {kids && stars > 0 ? <Sunburst size={260} color={theme.colors.primaryContainer} /> : null}
            <View style={kids ? { backgroundColor: theme.colors.surface, borderRadius: 100, padding: 10 } : undefined}>
              <ProgressRing value={score ? score.ring : accuracy} size={kids ? 160 : 144} tone={(score ? score.ring : accuracy) >= 0.7 ? 'success' : 'warning'} label={score ? score.label : copy.results.accuracy(pct)}>
                <View style={{ alignItems: 'center' }}>
                  <Text variant="statLg">{score ? score.big : `${pct}%`}</Text>
                  <Text variant="caption" color="textMuted">{score ? score.small : `${correct}/${total}`}</Text>
                </View>
              </ProgressRing>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: theme.spacing.xs }} accessible accessibilityLabel={copy.results.stars(stars)}>
            {[1, 2, 3].map((n) => (
              <Animated.View key={n} entering={ZoomIn.delay(200 + n * 160).springify()}>
                <Icon name={n <= stars ? 'star' : 'star-outline'} size={kids ? 64 : 44} color={n <= stars ? 'star' : 'textSubtle'} />
              </Animated.View>
            ))}
          </View>
          <Animated.View entering={FadeInUp.delay(700)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: theme.spacing.sm }}>
            {xp !== undefined ? <Chip variant="status" tone="primary" icon="sparkles" label={copy.results.xp(xp)} /> : null}
            {streak && streak > 0 ? <Chip variant="status" tone="warning" icon="flame" label={`${streak}`} /> : null}
            {(chips ?? []).map((c) => (
              <Chip key={c.label} variant="status" tone={c.tone} icon={c.icon} label={c.label} />
            ))}
          </Animated.View>
          {kids || cheer ? (
            <Text variant="h3" align="center">
              {cheer ?? copy.results.cheer[Math.max(0, Math.min(3, stars))]}
            </Text>
          ) : null}
        </View>
      ) : null}

      {sticker ? (
        <Animated.View entering={ZoomIn.delay(900).springify()} style={{ alignItems: 'center', gap: theme.spacing.sm }}>
          <View accessible accessibilityLabel={`${copy.results.newSticker}: ${sticker.label}`} style={{ width: 150, height: 150, borderRadius: 75, borderWidth: 4, borderStyle: 'dashed', borderColor: theme.colors.secondary, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <PictureById id={sticker.imageId} size={104} />
          </View>
          <Text variant="h3" color="secondary">
            {sticker.label}
          </Text>
        </Animated.View>
      ) : null}

      {unlocked && unlocked.length > 0 ? (
        <Card variant="filled" tone="success" style={{ gap: theme.spacing.sm }}>
          <Text variant="overline" color="onSuccessContainer">
            {copy.testout.unlocked}
          </Text>
          {unlocked.map((u) => (
            <View key={u} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="check-circle" size={20} color="onSuccessContainer" />
              <Text variant="body" color="onSuccessContainer" style={{ flex: 1 }}>
                {u}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      {showMistakes ? (
      <View style={{ gap: theme.spacing.md }}>
        <Text variant="h3" accessibilityRole="header">
          {copy.results.mistakes}
        </Text>
        {mistakes.length === 0 ? (
          kids ? (
            <Text variant="body" color="textMuted">
              {copy.results.noMistakes}
            </Text>
          ) : (
            <Card variant="outlined" tint="success" style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <Icon name="check-circle" size={22} color="onSuccessContainer" />
              <Text variant="body" color="onSuccessContainer" style={{ flex: 1 }}>
                {copy.results.noMistakes}
              </Text>
            </Card>
          )
        ) : (
          mistakes.map((m, i) => (
            <Card key={m.id} variant="outlined" tint={kids ? undefined : MISTAKE_TINTS[i % MISTAKE_TINTS.length]} style={{ gap: 4 }}>
              <Text variant="bodySm" color={kids ? 'textMuted' : toneColors(theme, MISTAKE_TINTS[i % MISTAKE_TINTS.length]!).fg}>
                {m.prompt}
              </Text>
              {m.answer ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="check-circle" size={18} color={kids ? 'success' : toneColors(theme, MISTAKE_TINTS[i % MISTAKE_TINTS.length]!).fg} />
                  <Text variant="title" style={{ flex: 1 }}>
                    {m.answer}
                  </Text>
                </View>
              ) : null}
            </Card>
          ))
        )}
      </View>
      ) : null}
    </Screen>
  );
}
