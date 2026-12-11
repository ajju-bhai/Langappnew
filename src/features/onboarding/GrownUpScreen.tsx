import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Banner, Button, Screen, Text } from '@/components';
import { Illustration } from '@/ui/illustrations';
import { useTheme } from '@/design/theme';
import { ParentTheme } from '@/features/parent/ParentTheme';
import { ParentGate } from '@/features/parent/ParentGate';
import { LimitPicker } from '@/features/parent/LimitPicker';
import { ParentalSwitches } from '@/features/parent/ParentalSwitches';
import { grantParentAccess } from '@/features/parent/parentSession';
import { useOnboarding } from './OnboardingContext';
import { StepHeader } from './StepHeader';

type Stage = 'note' | 'gate' | 'settings';

/**
 * Kids only. A short note for the parent, then the gate, then the parental defaults. The child never sees the
 * settings because the sum has to be answered first. The whole step uses the calm grown-up look.
 */
export function GrownUpScreen() {
  const router = useRouter();
  const { draft, set, commit } = useOnboarding();
  const [stage, setStage] = useState<Stage>('note');
  const name = draft.name.trim() || 'your child';

  const finish = () => {
    commit();
    router.push('/onboarding/start');
  };

  return (
    <ParentTheme>
      <Inner stage={stage} setStage={setStage} name={name} onBack={() => router.back()} onFinish={finish} parental={draft.parental} setParental={(p) => set({ parental: { ...draft.parental, ...p } })} />
    </ParentTheme>
  );
}

function Inner({
  stage,
  setStage,
  name,
  onBack,
  onFinish,
  parental,
  setParental,
}: {
  stage: Stage;
  setStage: (s: Stage) => void;
  name: string;
  onBack: () => void;
  onFinish: () => void;
  parental: ReturnType<typeof useOnboarding>['draft']['parental'];
  setParental: (patch: Partial<ReturnType<typeof useOnboarding>['draft']['parental']>) => void;
}) {
  const theme = useTheme();
  const reduce = useReducedMotion();

  if (stage === 'gate') {
    return (
      <Screen appBar={<StepHeader step={3} total={4} onBack={() => setStage('note')} />} contentContainerStyle={{ justifyContent: 'center' }}>
        <ParentGate
          reason="This step is for a parent or carer."
          cancelLabel="Back"
          onCancel={() => setStage('note')}
          onPass={() => {
            grantParentAccess();
            setStage('settings');
          }}
        />
      </Screen>
    );
  }

  if (stage === 'settings') {
    return (
      <Screen
        appBar={<StepHeader step={3} total={4} onBack={() => setStage('note')} />}
        gap={theme.spacing.xl}
        footer={<Button label="Continue" size="lg" fullWidth onPress={onFinish} testID="grownup-continue" />}
      >
        <Animated.View entering={reduce ? undefined : FadeIn.duration(240)} style={{ gap: theme.spacing.xl }}>
          <View style={{ gap: theme.spacing.xs }}>
            <Text variant="h1" accessibilityRole="header">
              Set up for {name}
            </Text>
            <Text variant="body" color="textMuted">
              These are only defaults. You can change them any time in the grown-up area.
            </Text>
          </View>
          <ParentalSwitches value={parental} onChange={setParental} />
          <View style={{ gap: theme.spacing.md }}>
            <Text variant="h3" accessibilityRole="header">
              Daily time limit
            </Text>
            <LimitPicker value={parental.dailyLimitMinutes} onChange={(m) => setParental({ dailyLimitMinutes: m })} />
          </View>
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen
      appBar={<StepHeader step={3} total={4} onBack={onBack} />}
      gap={theme.spacing.xl}
      footer={<Button label="I am the grown-up" size="lg" fullWidth onPress={() => setStage('gate')} testID="grownup-start" />}
    >
      <View style={{ alignItems: 'center', gap: theme.spacing.base, paddingTop: theme.spacing.base }}>
        <Illustration id="owl" size={112} />
        <Text variant="h1" align="center" accessibilityRole="header">
          A note for the grown-up
        </Text>
        <Text variant="body" color="textMuted" align="center">
          {`Hand the phone to a parent or carer for this next step. They can choose how long ${name} plays each day and whether lessons open in order.`}
        </Text>
      </View>
      <Banner tone="info" message="Nothing is shared and there are no ads. Everything stays on this phone." />
    </Screen>
  );
}
