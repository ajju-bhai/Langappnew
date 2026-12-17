import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { BottomSheet, Button, IconBadge, Text, toneColors } from '@/components';
import { useTheme } from '@/design/theme';
import { Icon } from '@/icons/Icon';
import { STICKERS } from '@/core/engine/stickers';
import type { ChestReward, ChestState } from '@/core/play/quests';
import { Confetti } from '@/exercises/Confetti';
import { KidsPicture } from '@/features/kids/KidsPicture';
import { CandyBubble } from '@/features/kids/parts';
import { playCopyFor } from './copy';
import { chestLine, chestPreview, rewardLines } from './logic';

export interface ChestButtonProps {
  state: ChestState;
  /** What the chest holds now (shown while it is closed). */
  reward: ChestReward;
  onOpen: () => void;
}

/** A gentle wobble while the chest waits to be opened; still under reduce-motion. */
function useWobble(active: boolean) {
  const reduce = useReducedMotion();
  const r = useSharedValue(0);
  useEffect(() => {
    r.value = active && !reduce ? withRepeat(withSequence(withTiming(-8, { duration: 160 }), withTiming(8, { duration: 320 }), withTiming(0, { duration: 160 }), withTiming(0, { duration: 1400 })), -1, false) : 0;
  }, [active, reduce, r]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value}deg` }] }));
}

/** The reward chest under the quests: locked until all three are done, then an Open button, then "opened today". */
export function ChestButton({ state, reward, onOpen }: ChestButtonProps) {
  const theme = useTheme();
  const { colors } = theme;
  const kids = theme.isKids;
  const c = playCopyFor(kids);
  const wobble = useWobble(state === 'ready');
  const line = chestLine(state, kids);
  const preview = state === 'claimed' ? undefined : chestPreview(reward, kids);
  const label = [c.chestTitle, line, preview].filter(Boolean).join('. ');

  if (kids) {
    const sun = theme.candy.sun;
    const ready = state === 'ready';
    return (
      <View
        testID={`chest-${state}`}
        style={{
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.radius.lg,
          borderWidth: 2,
          borderStyle: state === 'locked' ? 'dashed' : 'solid',
          borderBottomWidth: state === 'locked' ? 2 : 5,
          borderColor: state === 'locked' ? colors.borderStrong : sun.edge,
          backgroundColor: state === 'locked' ? colors.surfaceAlt : sun.container,
        }}
      >
        <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Animated.View style={wobble}>
            <CandyBubble candy={sun} size={60} dim={state === 'locked'}>
              <Icon name={state === 'claimed' ? 'check' : state === 'locked' ? 'lock' : 'gift'} size={32} color={sun.onContainer} />
            </CandyBubble>
          </Animated.View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title" color={state === 'locked' ? 'text' : sun.onContainer}>
              {c.chestTitle}
            </Text>
            <Text variant="bodySm" color={state === 'locked' ? 'textMuted' : sun.onContainer}>
              {line}
            </Text>
            {preview ? (
              <Text variant="caption" color={state === 'locked' ? 'textMuted' : sun.onContainer}>
                {preview}
              </Text>
            ) : null}
          </View>
        </View>
        {ready ? <Button label={c.chestOpen} icon="gift" fullWidth onPress={onOpen} testID="chest-open" /> : null}
      </View>
    );
  }

  // Teens and adults: a warm orange row (green once opened today), the icon on a plain badge.
  const tone = state === 'claimed' ? 'success' : 'speaking';
  const pair = toneColors(theme, tone);
  return (
    <View
      testID={`chest-${state}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: theme.spacing.md, padding: theme.spacing.sm, paddingRight: theme.spacing.md, borderRadius: theme.radius.md, backgroundColor: pair.bg }}
    >
      <View accessible accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, flexGrow: 1, flexBasis: 180 }}>
        <Animated.View style={wobble}>
          <IconBadge icon={state === 'claimed' ? 'check' : 'gift'} tone={tone} size={44} onTint />
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text variant="title">{c.chestTitle}</Text>
          <Text variant="bodySm" color={pair.fg}>
            {line}
          </Text>
          {preview ? (
            <Text variant="caption" color={pair.fg}>
              {preview}
            </Text>
          ) : null}
        </View>
      </View>
      {state === 'ready' ? <Button label={c.chestOpen} icon="gift" size="sm" onPress={onOpen} testID="chest-open" /> : null}
    </View>
  );
}

/** The opened chest: confetti, the prize growing in (a fade under reduce-motion) and what was inside. */
export function ChestRewardSheet({ reward: shownReward, onClose }: { reward: ChestReward | null; onClose: () => void }) {
  const theme = useTheme();
  // Keep the last prize on screen while the sheet slides away.
  const [reward, setReward] = useState<ChestReward | null>(shownReward);
  useEffect(() => {
    if (shownReward) setReward(shownReward);
  }, [shownReward]);
  const { colors } = theme;
  const kids = theme.isKids;
  const c = playCopyFor(kids);
  const reduce = useReducedMotion();
  const scale = useSharedValue(reduce ? 1 : 0.4);
  const opacity = useSharedValue(0);
  const visible = shownReward !== null;
  useEffect(() => {
    if (!visible) return;
    if (reduce) {
      scale.value = 1;
      opacity.value = 0;
      opacity.value = withTiming(1, { duration: theme.motion.duration.base });
    } else {
      scale.value = 0.4;
      opacity.value = 1;
      scale.value = withSpring(1, { damping: 9, stiffness: 160 });
    }
  }, [visible, reduce, scale, opacity, theme.motion.duration.base]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  const sticker = reward?.stickerId ? STICKERS.find((s) => s.id === reward.stickerId) : undefined;
  const lines = reward ? rewardLines(reward, kids, sticker?.label) : [];
  const sky = theme.candy.sky;
  const sun = theme.candy.sun;

  return (
    <BottomSheet visible={visible} onClose={onClose} title={c.rewardTitle} testID="chest-reward" footer={<Button label={c.rewardOk} fullWidth onPress={onClose} testID="chest-reward-ok" />}>
      <View style={{ alignItems: 'center', gap: theme.spacing.base, paddingVertical: theme.spacing.base, overflow: 'hidden' }}>
        {visible ? <Confetti count={18} /> : null}
        <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }, pop]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {kids ? (
            <CandyBubble candy={reward?.freeze ? sky : sun} size={88}>
              <Icon name={reward?.freeze ? 'shield' : 'star'} size={48} color={reward?.freeze ? sky.onContainer : colors.star} />
            </CandyBubble>
          ) : (
            <IconBadge icon={reward?.freeze ? 'shield' : 'star'} tone={reward?.freeze ? 'info' : 'warning'} size={80} shape="circle" />
          )}
          {kids && sticker ? (
            <CandyBubble candy={theme.candy.berry} size={88}>
              <KidsPicture id={sticker.imageId} size={60} />
            </CandyBubble>
          ) : null}
        </Animated.View>
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={lines.join('. ')} style={{ gap: theme.spacing.xs, alignSelf: 'stretch' }}>
          {lines.map((l) => (
            <Text key={l} variant={kids ? 'h3' : 'title'} align="center">
              {l}
            </Text>
          ))}
        </View>
      </View>
    </BottomSheet>
  );
}
