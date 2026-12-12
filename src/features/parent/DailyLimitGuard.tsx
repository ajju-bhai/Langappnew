import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Modal, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { usePathname } from 'expo-router';
import { localDay } from '@/core';
import { Button, Screen, Text } from '@/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/design/theme';
import { useActiveProfile, useProgress, useTesterMode, tzOffsetMinutesEast } from '@/state/hooks';
import { dailyLimit } from '@/state/selectors';
import { ParentGate } from './ParentGate';
import { ParentTheme } from './ParentTheme';
import { grantParentAccess } from './parentSession';
import { addExtension, EXTEND_OPTIONS, extraFor, parseExtension, withExtension, type LimitExtension } from './logic/limit';

const STORAGE_KEY = 'wordtrail.limitExtension.v1';

export interface DailyLimitState {
  /** Limit in minutes including today's extension, null when the parent set none. */
  limit: number | null;
  used: number;
  remaining: number | null;
  /** True for a kids profile whose time for today is used up. */
  reached: boolean;
  extendedBy: number;
  /** Add minutes for today (call only after the parent gate was passed). */
  extend: (minutes: number) => void;
}

/**
 * Today's play time against the parent's limit. Re-checks every minute and whenever progress changes.
 * Safe with no profile and for teen/adult profiles (never reached).
 */
export function useDailyLimit(): DailyLimitState {
  const profile = useActiveProfile();
  const { progress } = useProgress();
  const { testerMode } = useTesterMode();
  const [now, setNow] = useState(() => Date.now());
  const [ext, setExt] = useState<LimitExtension | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setExt(parseExtension(raw)))
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const tz = tzOffsetMinutesEast();
  const day = localDay(now, tz);
  const profileId = profile?.id ?? null;
  const extra = extraFor(ext, profileId, day);

  const state = useMemo(() => {
    const kids = profile?.track === 'kids';
    const r = dailyLimit(progress, kids ? withExtension(profile?.parental, extra) : undefined, now, tz);
    return { limit: r.limit, used: r.used, remaining: r.remaining, reached: kids && r.reached && !testerMode };
  }, [profile, progress, extra, now, tz, testerMode]);

  const extend = useCallback(
    (minutes: number) => {
      if (!profileId) return;
      const next = addExtension(ext, profileId, localDay(Date.now(), tzOffsetMinutesEast()), minutes);
      setExt(next);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
    },
    [ext, profileId],
  );

  return { ...state, extendedBy: extra, extend };
}

/**
 * Wrap the kids layout with this. When the daily limit is used up a full-screen "Time for a break" covers the app.
 * The children stay mounted underneath (nothing is lost) but are hidden from screen readers. The grown-up area
 * (/kids/parent/*) is never covered, so a parent can still change the limit.
 *
 *   <DailyLimitGuard><Stack screenOptions={{ headerShown: false }} /></DailyLimitGuard>
 */
export function DailyLimitGuard({ children }: { children: React.ReactNode }) {
  const state = useDailyLimit();
  const pathname = usePathname();
  const inParentArea = pathname.startsWith('/kids/parent');
  const blocked = state.reached && !inParentArea;

  return (
    <View style={styles.fill}>
      <View style={styles.fill} importantForAccessibility={blocked ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={blocked}>
        {children}
      </View>
      {blocked ? <BreakScreen state={state} /> : null}
    </View>
  );
}

function BreakScreen({ state }: { state: DailyLimitState }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [gate, setGate] = useState(false);
  const [stage, setStage] = useState<'gate' | 'extend'>('gate');
  const bob = useSharedValue(0);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (reduce) return;
    bob.value = withRepeat(withSequence(withTiming(-12, { duration: 1300, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.quad) })), -1, false);
  }, [bob, reduce]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

  const close = () => {
    setGate(false);
    setStage('gate');
  };

  return (
    <Animated.View entering={reduce ? undefined : FadeIn.duration(320)} style={[StyleSheet.absoluteFill, styles.overlay]} accessibilityViewIsModal testID="limit-break">
      <Screen
        gap={theme.spacing.xl}
        contentContainerStyle={{ justifyContent: 'center' }}
        footer={<Button label="Grown-up: need more time?" variant="ghost" icon="parent" fullWidth onPress={() => setGate(true)} testID="limit-grownup" />}
      >
        <View style={{ alignItems: 'center', gap: theme.spacing.base }}>
          <Animated.View style={bobStyle}>
            <Illustration id="owl" size={170} />
          </Animated.View>
          <Text variant="h1" align="center" accessibilityRole="header">
            Time for a break
          </Text>
          <Text variant="body" align="center" color="textMuted">
            You have played a lot today. Rest your eyes, have a stretch and a drink of water. See you tomorrow!
          </Text>
        </View>
      </Screen>

      <Modal visible={gate} animationType="slide" onRequestClose={close} statusBarTranslucent>
        <ParentTheme>
          <Screen background="surface" contentContainerStyle={{ justifyContent: 'center' }}>
            {stage === 'gate' ? (
              <ParentGate
                reason="Answer this sum to give more time today."
                onCancel={close}
                onPass={() => {
                  grantParentAccess();
                  setStage('extend');
                }}
              />
            ) : (
              <ExtendOptions
                onPick={(m) => {
                  state.extend(m);
                  close();
                }}
                onDone={close}
              />
            )}
          </Screen>
        </ParentTheme>
      </Modal>
    </Animated.View>
  );
}

function ExtendOptions({ onPick, onDone }: { onPick: (minutes: number) => void; onDone: () => void }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.xl }}>
      <View style={{ gap: theme.spacing.sm }}>
        <Text variant="h2" align="center" accessibilityRole="header">
          Add time for today?
        </Text>
        <Text variant="body" color="textMuted" align="center">
          The extra time only counts for today. Tomorrow the normal limit applies again.
        </Text>
      </View>
      <View style={{ gap: theme.spacing.md }}>
        {EXTEND_OPTIONS.map((m, i) => (
          <Button key={m} label={`Add ${m} minutes`} size="lg" fullWidth variant={i === 0 ? 'primary' : 'tonal'} onPress={() => onPick(m)} testID={`limit-extend-${m}`} />
        ))}
        <Button label="No, that is enough for today" variant="ghost" fullWidth onPress={onDone} testID="limit-extend-no" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  overlay: { zIndex: 1000, elevation: 1000 },
});
