import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Picture, PressableScale, Screen, Text, TextField } from '@/components';
import { Icon } from '@/icons/Icon';
import { useTheme } from '@/design/theme';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';
import { avatarChoices, cleanName, MAX_NAME_LENGTH } from './logic/options';

const COLUMNS = 4;
const GAP = 12;

export function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { draft, set } = useOnboarding();
  const track = draft.track ?? 'adult';
  const kids = track === 'kids';
  const choices = avatarChoices(track);
  const cell = Math.floor((Math.min(width, theme.layout.maxContentWidth + theme.layout.gutter * 2) - theme.layout.gutter * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const hasName = cleanName(draft.name).length > 0;

  const next = () => router.push(kids ? '/onboarding/grownup' : '/onboarding/goal');

  return (
    <Screen
      appBar={<StepHeader step={2} total={4} onBack={() => router.back()} />}
      gap={theme.spacing.xl}
      footer={<Button label="Continue" size="lg" fullWidth disabled={!hasName} onPress={next} testID="profile-continue" />}
    >
      <View style={{ gap: theme.spacing.xs }}>
        <Text variant="h1" accessibilityRole="header">
          {kids ? 'What is your name?' : 'What should we call you?'}
        </Text>
        <Text variant="body" color="textMuted">
          {kids ? 'Type it in, or ask a grown-up to help.' : 'A first name is fine.'}
        </Text>
      </View>

      <TextField
        label="Your name"
        placeholder="Type your name"
        value={draft.name}
        onChangeText={(v) => set({ name: v })}
        maxLength={MAX_NAME_LENGTH}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={() => hasName && next()}
        testID="name-input"
        accessibilityLabel="Your name"
      />

      <View style={{ gap: theme.spacing.md }}>
        <Text variant="h3" accessibilityRole="header">
          Pick a picture
        </Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
          {choices.map((a) => {
            const selected = draft.avatar === a.glyph;
            return (
              <PressableScale
                key={a.glyph}
                onPress={() => set({ avatar: a.glyph })}
                accessibilityRole="radio"
                accessibilityLabel={a.label}
                accessibilityState={{ selected, checked: selected }}
                testID={`avatar-${a.label.toLowerCase()}`}
                style={{
                  width: cell,
                  height: cell,
                  borderRadius: theme.radius.lg,
                  borderWidth: 3,
                  borderColor: selected ? theme.colors.primary : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? theme.colors.primaryContainer : theme.colors.surface,
                }}
              >
                <Picture source={{ kind: 'emoji', glyph: a.glyph, tint: a.tint }} size={Math.max(48, cell - 20)} />
                {selected ? (
                  <View style={{ position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="check" size={16} color="onPrimary" />
                  </View>
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
