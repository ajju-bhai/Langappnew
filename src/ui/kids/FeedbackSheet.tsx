import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChunkyButton } from '@/ui/components';
import { useTheme } from '@/ui/theme';
import { Illustration } from '@/ui/illustrations';
import { CheckCircle } from './icons';
import { useKidsSpeech } from './useKidsSpeech';

interface Props {
  correct: boolean;
  /** Spoken + shown headline, e.g. "Great job!". */
  title: string;
  onContinue: () => void;
  continueLabel?: string;
}

/** Bottom feedback sheet shown after an answer. Voices the title once on mount. */
export function FeedbackSheet({ correct, title, onContinue, continueLabel = 'Continue' }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { say } = useKidsSpeech();

  useEffect(() => {
    say(title);
    Haptics.notificationAsync(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bg = correct ? '#dcfce7' : '#ffedd5';
  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: bg,
        borderTopLeftRadius: t.radius.lg,
        borderTopRightRadius: t.radius.lg,
        padding: t.spacing.md,
        paddingBottom: t.spacing.md + insets.bottom,
        gap: t.spacing.md,
        borderTopWidth: 3,
        borderColor: correct ? t.colors.success : t.colors.primary,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
        {correct ? <CheckCircle size={56} /> : <Illustration id="owl" size={64} />}
        <Text accessibilityRole="header" style={{ flex: 1, fontFamily: t.fonts.headingBold, fontSize: t.text.title + 4, color: correct ? t.colors.successShadow : t.colors.primaryShadow }}>
          {title}
        </Text>
      </View>
      <ChunkyButton label={continueLabel} tone={correct ? 'success' : 'primary'} onPress={onContinue} />
    </Animated.View>
  );
}
