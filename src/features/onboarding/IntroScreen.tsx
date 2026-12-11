import React, { useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  FadeInDown,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Button, Picture, Screen, Text } from '@/components';
import { useTheme } from '@/design/theme';
import type { PictureTint } from '@/design/tokens';

interface Slide {
  glyph: string;
  tint: PictureTint;
  title: string;
  body: string;
}

const SLIDES: readonly Slide[] = [
  {
    glyph: '🌱',
    tint: 'teal',
    title: 'A few minutes a day',
    body: 'Lessons are short enough to finish on a bus ride. Come back tomorrow and pick up where you stopped.',
  },
  {
    glyph: '🎧',
    tint: 'sun',
    title: 'Listen, say it, write it',
    body: 'Every lesson mixes hearing, speaking and typing, so words stick. Get one wrong and you see the right answer straight away.',
  },
  {
    glyph: '🗺️',
    tint: 'violet',
    title: 'Start wherever you like',
    body: 'Begin at the first lesson, or take a short quiz and we will find the right level for you. You can change your mind later.',
  },
];

function SlideView({ slide, index, scrollX, width }: { slide: Slide; index: number; scrollX: SharedValue<number>; width: number }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const bob = useSharedValue(0);
  React.useEffect(() => {
    if (reduce) return;
    bob.value = withRepeat(withSequence(withTiming(-10, { duration: 1400, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) })), -1, false);
  }, [bob, reduce]);

  const art = useAnimatedStyle(() => {
    const offset = scrollX.value - index * width;
    return {
      opacity: interpolate(Math.abs(offset), [0, width * 0.7], [1, 0.2], Extrapolation.CLAMP),
      transform: [
        { translateX: reduce ? 0 : offset * -0.35 },
        { translateY: bob.value },
        { scale: reduce ? 1 : interpolate(Math.abs(offset), [0, width], [1, 0.8], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <View style={{ width, paddingHorizontal: theme.layout.gutter, justifyContent: 'center', alignItems: 'center', gap: theme.spacing.xl }}>
      <Animated.View style={art}>
        <Picture source={{ kind: 'emoji', glyph: slide.glyph, tint: slide.tint }} size={148} />
      </Animated.View>
      <View style={{ gap: theme.spacing.md, alignItems: 'center' }}>
        <Text variant="h1" align="center" accessibilityRole="header">
          {slide.title}
        </Text>
        <Text variant="body" color="textMuted" align="center">
          {slide.body}
        </Text>
      </View>
    </View>
  );
}

function Dot({ index, scrollX, width }: { index: number; scrollX: SharedValue<number>; width: number }) {
  const theme = useTheme();
  const style = useAnimatedStyle(() => {
    const p = scrollX.value / width;
    const near = interpolate(p, [index - 1, index, index + 1], [0, 1, 0], Extrapolation.CLAMP);
    return { width: 8 + near * 20, opacity: 0.35 + near * 0.65 };
  });
  return <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: theme.colors.primary }, style]} />;
}

/** Three-slide welcome. Swipe or tap Next; Skip jumps straight to the questions. */
export function IntroScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();
  const scrollX = useSharedValue(0);
  const ref = useRef<Animated.ScrollView>(null);
  const [page, setPage] = useState(0);
  const last = page === SLIDES.length - 1;

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  const goNext = () => {
    if (last) {
      router.push('/onboarding/who');
      return;
    }
    const next = page + 1;
    ref.current?.scrollTo({ x: next * width, animated: !reduce });
    setPage(next);
  };

  return (
    <Screen
      scroll={false}
      padded={false}
      footer={
        <View style={{ gap: theme.spacing.base }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: theme.spacing.xs }} accessible accessibilityLabel={`Page ${page + 1} of ${SLIDES.length}`}>
            {SLIDES.map((s, i) => (
              <Dot key={s.title} index={i} scrollX={scrollX} width={width} />
            ))}
          </View>
          <Button label={last ? 'Get started' : 'Next'} size="lg" fullWidth onPress={goNext} testID="intro-next" />
        </View>
      }
    >
      <View style={{ alignItems: 'flex-end', paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.xs, minHeight: 48 }}>
        {!last ? (
          <Animated.View entering={reduce ? undefined : FadeInDown.duration(200)}>
            <Button label="Skip" variant="ghost" size="sm" onPress={() => router.push('/onboarding/who')} testID="intro-skip" />
          </Animated.View>
        ) : null}
      </View>
      <Animated.ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
        contentContainerStyle={{ alignItems: 'center' }}
      >
        {SLIDES.map((s, i) => (
          <SlideView key={s.title} slide={s} index={i} scrollX={scrollX} width={width} />
        ))}
      </Animated.ScrollView>
    </Screen>
  );
}
