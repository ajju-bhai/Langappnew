import React, { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { checkChallenge, generateChallenge, type GateChallenge } from '@/core';
import { t } from '@/i18n/ui.en';
import { Button, Card, Text } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { usePrefs } from '@/state/hooks';
import { NumberPad } from './NumberPad';

const MAX_DIGITS = 3;

export interface ParentGateProps {
  /** Called once with a correct answer. */
  onPass: () => void;
  onCancel?: () => void;
  /** One line under the title saying why a grown-up is needed. */
  reason?: string;
  cancelLabel?: string;
}

/**
 * The grown-up check: a sum answered on a number pad. A wrong answer clears the entry, shakes the box and asks a new
 * question, so guessing does not work. Render inside <ParentTheme> for the calm look.
 */
export function ParentGate({ onPass, onCancel, reason, cancelLabel = 'Not now' }: ParentGateProps) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const { prefs } = usePrefs();
  const [challenge, setChallenge] = useState<GateChallenge>(() => generateChallenge());
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  useEffect(() => {
    if (wrong) AccessibilityInfo.announceForAccessibility(t('parent.gate.wrong'));
  }, [wrong]);

  const submit = useCallback(() => {
    if (input.length === 0) return;
    if (checkChallenge(challenge, input)) {
      if (prefs.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      onPass();
      return;
    }
    if (prefs.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    setWrong(true);
    setInput('');
    setChallenge(generateChallenge());
    if (!reduce) shake.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 80 }), withTiming(-6, { duration: 70 }), withTiming(0, { duration: 50 }));
  }, [challenge, input, onPass, prefs.haptics, reduce, shake]);

  return (
    <View style={{ gap: theme.spacing.xl }}>
      <View style={{ alignItems: 'center', gap: theme.spacing.sm }}>
        <Icon name="parent" size={40} color="primaryText" />
        <Text variant="h2" accessibilityRole="header" align="center">
          {t('parent.gate.title')}
        </Text>
        <Text variant="body" color="textMuted" align="center">
          {reason ?? 'Answer this sum to carry on. It keeps little fingers out.'}
        </Text>
      </View>

      <Card tone="primary" variant="filled" style={{ alignItems: 'center', gap: theme.spacing.md }}>
        <Text variant="h1" color="onPrimaryContainer" align="center" testID="gate-question">
          {challenge.question}
        </Text>
        <Animated.View
          accessible
          accessibilityLabel={input ? `Your answer: ${input}` : 'Your answer is empty'}
          style={[
            {
              alignSelf: 'stretch',
              minHeight: 56,
              borderRadius: theme.radius.md,
              borderWidth: 2,
              borderColor: wrong ? theme.colors.danger : theme.colors.borderStrong,
              backgroundColor: theme.colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            },
            shakeStyle,
          ]}
        >
          <Text variant="statLg" align="center">
            {input || ' '}
          </Text>
        </Animated.View>
        {wrong ? (
          <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
            <Icon name="error" size={18} color="onPrimaryContainer" />
            <Text variant="label" color="onPrimaryContainer" testID="gate-wrong">
              {t('parent.gate.wrong')} Here is a new question.
            </Text>
          </View>
        ) : null}
      </Card>

      <NumberPad
        haptics={prefs.haptics}
        onDigit={(d) => setInput((v) => (v.length >= MAX_DIGITS ? v : v + d))}
        onBackspace={() => setInput((v) => v.slice(0, -1))}
        onSubmit={submit}
        submitDisabled={input.length === 0}
      />

      {onCancel ? <Button label={cancelLabel} variant="ghost" fullWidth onPress={onCancel} testID="gate-cancel" /> : null}
    </View>
  );
}
