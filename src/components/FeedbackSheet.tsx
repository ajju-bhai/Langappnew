import React, { useEffect } from 'react';
import { AccessibilityInfo, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../design/theme';
import { Icon, type IconName } from '../icons/Icon';
import { Button } from './Button';
import { Text } from './Text';

export type FeedbackKind = 'correct' | 'incorrect' | 'near';

export interface FeedbackSheetProps {
  kind: FeedbackKind;
  /** Override the headline. Defaults are track-appropriate ("Correct" / "Not quite" / "Almost there"; kids: "Great job!" ...). */
  title?: string;
  /** The right answer, shown for incorrect and near results. */
  answer?: string;
  answerLabel?: string;
  explanation?: string;
  continueLabel?: string;
  onContinue: () => void;
  /** Extra content under the explanation (e.g. a "Hear it" AudioButton). */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PRO_TITLE: Record<FeedbackKind, string> = { correct: 'Correct', incorrect: 'Not quite', near: 'Almost there' };
const KIDS_TITLE: Record<FeedbackKind, string> = { correct: 'Great job!', incorrect: "Let's look again", near: 'So close!' };
const ICON: Record<FeedbackKind, IconName> = { correct: 'check-circle', incorrect: 'close-circle', near: 'bulb' };

/**
 * Sticky bottom panel shown after an answer is checked. Place it at the bottom of the lesson player.
 * Correctness is conveyed by icon + title + colour, never colour alone, and is announced to screen readers.
 */
export function FeedbackSheet({ kind, title, answer, answerLabel = 'Correct answer', explanation, continueLabel = 'Continue', onContinue, children, style, testID }: FeedbackSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { colors } = theme;
  const headline = title ?? (theme.isKids ? KIDS_TITLE : PRO_TITLE)[kind];
  const bg = kind === 'correct' ? colors.successContainer : kind === 'incorrect' && !theme.isKids ? colors.dangerContainer : colors.warningContainer;
  const fg = kind === 'correct' ? colors.onSuccessContainer : kind === 'incorrect' && !theme.isKids ? colors.onDangerContainer : colors.onWarningContainer;
  const showAnswer = !!answer && kind !== 'correct';

  useEffect(() => {
    const parts = [headline, showAnswer ? `${answerLabel}: ${answer}` : null, explanation].filter(Boolean);
    AccessibilityInfo.announceForAccessibility(parts.join('. '));
  }, [headline, showAnswer, answer, answerLabel, explanation]);

  return (
    <Animated.View
      entering={SlideInDown.duration(theme.motion.duration.slow)}
      exiting={SlideOutDown.duration(theme.motion.duration.base)}
      accessibilityLiveRegion="polite"
      testID={testID}
      style={[
        {
          backgroundColor: bg,
          borderTopLeftRadius: theme.radius.xl,
          borderTopRightRadius: theme.radius.xl,
          paddingHorizontal: theme.layout.gutter,
          paddingTop: theme.spacing.xl,
          paddingBottom: Math.max(insets.bottom, theme.spacing.base) + theme.spacing.sm,
          gap: theme.spacing.md,
          ...theme.elevation.e4,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <Icon name={ICON[kind]} size={theme.isKids ? 40 : 28} color={fg} />
        <Text variant={theme.isKids ? 'h2' : 'h3'} color={fg} accessibilityRole="header" style={{ flex: 1 }}>
          {headline}
        </Text>
      </View>
      {showAnswer ? (
        <View style={{ gap: theme.spacing.xxs }}>
          <Text variant="overline" color={fg}>
            {answerLabel}
          </Text>
          <Text variant="title" color={fg}>
            {answer}
          </Text>
        </View>
      ) : null}
      {explanation ? (
        <Text variant="bodySm" color={fg}>
          {explanation}
        </Text>
      ) : null}
      {children}
      <Button label={continueLabel} onPress={onContinue} variant="primary" size={theme.isKids ? 'lg' : 'md'} fullWidth />
    </Animated.View>
  );
}
