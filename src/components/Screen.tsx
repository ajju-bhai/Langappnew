import React from 'react';
import { KeyboardAvoidingView, Platform, View, type RefreshControlProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '../design/theme';
import { PageWash } from './PageWash';

export interface ScreenProps {
  children?: React.ReactNode;
  /** Scrollable body (default true). Use false for fixed layouts such as the lesson player. */
  scroll?: boolean;
  /** Fixed header. Pass a function to receive the scroll offset for collapsing large titles. */
  appBar?: React.ReactNode | ((scrollY: SharedValue<number>) => React.ReactNode);
  /** Pinned bottom area (sticky Check button, tab content footers). */
  footer?: React.ReactNode;
  /** Apply the 20dp gutter and bottom padding to the body. Default true. */
  padded?: boolean;
  /** Vertical gap between direct children. */
  gap?: number;
  /** 'bg' (default) draws the page's colourful wash behind the screen; 'surface' is a flat card-coloured page. */
  background?: 'bg' | 'surface';
  edges?: Edge[];
  keyboardAvoiding?: boolean;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Screen({
  children,
  scroll = true,
  appBar,
  footer,
  padded = true,
  gap,
  background = 'bg',
  edges = ['top', 'bottom', 'left', 'right'],
  keyboardAvoiding = true,
  refreshControl,
  contentContainerStyle,
  testID,
}: ScreenProps) {
  const theme = useTheme();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const bg = theme.colors[background];
  const bodyPad: ViewStyle = padded ? { paddingHorizontal: theme.layout.gutter, paddingTop: theme.spacing.base, paddingBottom: theme.spacing.xl } : {};
  const inner: ViewStyle = { width: '100%', maxWidth: theme.layout.maxContentWidth + (padded ? theme.layout.gutter * 2 : 0), alignSelf: 'center', ...(gap !== undefined ? { gap } : null) };

  const body = scroll ? (
    <Animated.ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[{ flexGrow: 1 }, bodyPad, contentContainerStyle]}
      onScroll={onScroll}
      scrollEventThrottle={16}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      <View style={inner}>{children}</View>
    </Animated.ScrollView>
  ) : (
    <View style={[{ flex: 1 }, bodyPad, contentContainerStyle]}>
      <View style={[inner, { flex: 1 }]}>{children}</View>
    </View>
  );

  const content = (
    <>
      {typeof appBar === 'function' ? appBar(scrollY) : appBar}
      {body}
      {footer ? (
        <View style={{ paddingHorizontal: padded ? theme.layout.gutter : 0, paddingVertical: theme.spacing.md, backgroundColor: background === 'bg' ? theme.colors.bar : bg, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          {footer}
        </View>
      ) : null}
    </>
  );

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: bg }} testID={testID}>
      {background === 'bg' ? <PageWash /> : null}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
