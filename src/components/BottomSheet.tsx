import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../design/theme';
import { Text } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** Pinned below the content (e.g. action buttons). */
  footer?: React.ReactNode;
  /** Wrap children in a ScrollView (for long content). */
  scroll?: boolean;
  /** Backdrop tap, drag-down and Android back close the sheet. Default true. */
  dismissable?: boolean;
  closeLabel?: string;
  children?: React.ReactNode;
  testID?: string;
}

/** Modal bottom sheet. Slides up (fades under reduce-motion) and closes by dragging the handle/title down. */
export function BottomSheet({ visible, onClose, title, footer, scroll, dismissable = true, closeLabel = 'Close', children, testID }: BottomSheetProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(winH);
  const backdrop = useSharedValue(0);
  const sheetH = useSharedValue(winH);
  const { duration } = theme.motion;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      backdrop.value = withTiming(1, { duration: duration.base });
      translateY.value = reduce ? 0 : withTiming(0, { duration: theme.motion.sheetDuration, easing: Easing.bezier(0.3, 0, 0, 1) });
    } else if (mounted) {
      const finish = (finished?: boolean) => {
        'worklet';
        if (finished) runOnJS(setMounted)(false);
      };
      if (reduce) {
        backdrop.value = withTiming(0, { duration: duration.fast }, finish);
      } else {
        backdrop.value = withTiming(0, { duration: duration.base });
        translateY.value = withTiming(sheetH.value, { duration: duration.base, easing: Easing.bezier(0.3, 0, 1, 1) }, finish);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduce]);

  const pan = Gesture.Pan()
    .enabled(dismissable)
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 100 || e.velocityY > 800) {
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, { damping: 20, stiffness: 240 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }], opacity: reduce ? backdrop.value : 1 }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));
  const onLayout = (e: LayoutChangeEvent) => {
    sheetH.value = e.nativeEvent.layout.height;
  };

  if (!mounted) return null;

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={dismissable ? onClose : undefined} testID={testID}>
      <GestureHandlerRootView style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.colors.overlay }, backdropStyle]}>
          <Pressable
            style={{ flex: 1 }}
            disabled={!dismissable}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            accessible={dismissable}
            importantForAccessibility={dismissable ? 'yes' : 'no'}
            onPress={onClose}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onLayout={onLayout}
          style={[
            {
              maxHeight: winH * 0.88,
              backgroundColor: theme.colors.surfaceRaised,
              borderTopLeftRadius: theme.radius.xl,
              borderTopRightRadius: theme.radius.xl,
              paddingBottom: Math.max(insets.bottom, theme.spacing.base),
              alignSelf: 'center',
              width: '100%',
              maxWidth: 640,
              ...theme.elevation.e4,
            },
            sheetStyle,
          ]}
        >
          <GestureDetector gesture={pan}>
            <View accessible={false}>
              <View style={{ alignItems: 'center', paddingTop: theme.spacing.md, paddingBottom: theme.spacing.sm }}>
                <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: theme.colors.borderStrong }} />
              </View>
              {title ? (
                <Text variant="h2" accessibilityRole="header" style={{ paddingHorizontal: theme.layout.gutter, paddingBottom: theme.spacing.md }}>
                  {title}
                </Text>
              ) : null}
            </View>
          </GestureDetector>
          {scroll ? (
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: theme.layout.gutter, paddingBottom: theme.spacing.base }}>
              {children}
            </ScrollView>
          ) : (
            <View style={{ flexShrink: 1, paddingHorizontal: theme.layout.gutter, paddingBottom: theme.spacing.base }}>{children}</View>
          )}
          {footer ? <View style={{ paddingHorizontal: theme.layout.gutter, paddingTop: theme.spacing.sm, gap: theme.spacing.sm }}>{footer}</View> : null}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}
