import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, ScrollView, Text, View } from 'react-native';
import Animated, { Easing, FadeInUp, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { awardNextSticker, type StickerDef } from '@/core';
import { useProgress } from '@/state/hooks';
import { ChunkyButton, StarRow } from '@/ui/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/ui/theme';
import { Confetti } from '@/ui/kids/Confetti';
import { StarIcon } from '@/ui/kids/icons';
import { useKidsSpeech } from '@/ui/kids/useKidsSpeech';

const num = (v: string | string[] | undefined, fallback = 0): number => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) ? n : fallback;
};

const CHEER = ['Oh no, let us try again!', 'Good try!', 'Well done! Two stars!', 'Amazing! Three stars!'];

/** Celebration after a lesson. recordLesson was already called by the lesson screen; this only awards a sticker. */
export default function KidsComplete() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ stars?: string; xp?: string; correct?: string; total?: string; prevBest?: string }>();
  const stars = Math.max(0, Math.min(3, num(params.stars)));
  const xp = num(params.xp);
  const prevBest = num(params.prevBest);
  const { progress, awardSticker, streakNow } = useProgress();
  const { say } = useKidsSpeech();
  const [sticker, setSticker] = useState<StickerDef | undefined>();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    let earned: StickerDef | undefined;
    // A sticker for a 3-star lesson, but only the first time (replays do not farm stickers).
    if (stars === 3 && prevBest < 3) {
      earned = awardNextSticker(progress).sticker;
      if (earned) awardSticker(earned.id);
    }
    setSticker(earned);
    Haptics.notificationAsync(stars > 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    const id = setTimeout(() => say(`${CHEER[stars] ?? 'Great job!'}${earned ? ' You got a new sticker!' : ''}`), 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.replace('/kids');
      return true;
    });
    return () => sub.remove();
  }, [router]);

  const wobble = useSharedValue(0);
  useEffect(() => {
    wobble.value = withRepeat(withSequence(withTiming(-6, { duration: 500, easing: Easing.inOut(Easing.quad) }), withTiming(6, { duration: 500, easing: Easing.inOut(Easing.quad) })), -1, true);
  }, [wobble]);
  const owlStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.value}deg` }] }));

  return (
    <View style={{ flex: 1, backgroundColor: '#ede9fe' }}>
      {stars > 0 ? <Confetti /> : null}
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing.lg, padding: t.spacing.lg, paddingTop: insets.top + t.spacing.lg }}>
        <Animated.View style={owlStyle}>
          <Illustration id="owl" size={150} />
        </Animated.View>

        <Animated.View entering={ZoomIn.delay(200).springify()}>
          <StarRow stars={stars} size={72} />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(500)} style={{ flexDirection: 'row', gap: t.spacing.md, flexWrap: 'wrap', justifyContent: 'center' }}>
          <View accessible accessibilityLabel={`${xp} experience points`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.colors.surface, borderRadius: t.radius.pill, paddingVertical: 8, paddingHorizontal: 18, borderWidth: 3, borderColor: t.colors.secondary }}>
            <StarIcon size={30} />
            <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.secondary }}>+{xp} XP</Text>
          </View>
          {streakNow > 0 ? (
            <View accessible accessibilityLabel={`${streakNow} day streak`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.colors.surface, borderRadius: t.radius.pill, paddingVertical: 8, paddingHorizontal: 18, borderWidth: 3, borderColor: t.colors.primary }}>
              <Illustration id="sun" size={30} />
              <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title, color: t.colors.primaryShadow }}>{streakNow}</Text>
            </View>
          ) : null}
        </Animated.View>

        {sticker ? (
          <Animated.View entering={ZoomIn.delay(900).springify()} style={{ alignItems: 'center', gap: 8 }}>
            <View
              accessible
              accessibilityLabel={`New sticker: ${sticker.label}`}
              style={{ width: 156, height: 156, borderRadius: 78, borderWidth: 5, borderStyle: 'dashed', borderColor: t.colors.secondary, backgroundColor: t.colors.surface, alignItems: 'center', justifyContent: 'center' }}
            >
              <Illustration id={sticker.imageId} size={110} />
            </View>
            <Text style={{ fontFamily: t.fonts.headingBold, fontSize: t.text.title - 4, color: t.colors.secondary }}>{sticker.label}</Text>
          </Animated.View>
        ) : null}

        <View style={{ alignSelf: 'stretch', maxWidth: 420, width: '100%', paddingBottom: insets.bottom }}>
          <ChunkyButton label="Back to map" onPress={() => router.replace('/kids')} />
        </View>
      </ScrollView>
    </View>
  );
}
