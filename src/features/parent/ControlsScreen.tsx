import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { defaultParental } from '@/core';
import { AppBar, Banner, Card, Screen, SectionHeader, Text } from '@/components';
import { useTheme } from '@/design/theme';
import { useActivity, useParental } from '@/state/hooks';
import { LimitPicker } from './LimitPicker';
import { ParentalSwitches } from './ParentalSwitches';
import { useRequireParent } from './useParentAccess';
import { formatMinutes } from './logic/stats';

export function ControlsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const allowed = useRequireParent();
  const { parental, updateParental } = useParental();
  const { today } = useActivity();
  if (!allowed) return null;
  const value = { ...defaultParental(), ...(parental ?? {}) };

  return (
    <Screen appBar={<AppBar title="Controls" onBack={() => router.back()} />} gap={theme.spacing.xl}>
      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="Daily time limit" subtitle={`Played today: ${formatMinutes(today.minutes)}`} />
        <Card style={{ gap: theme.spacing.md }}>
          <LimitPicker value={value.dailyLimitMinutes} onChange={(m) => updateParental({ dailyLimitMinutes: m })} />
          <Text variant="bodySm" color="textMuted">
            When the time is used up, your child sees a break screen. A grown-up can add 10 or 20 more minutes from there.
          </Text>
        </Card>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SectionHeader title="What your child can do" />
        <Card padding="sm">
          <ParentalSwitches value={value} onChange={updateParental} />
        </Card>
      </View>

      <Banner tone="info" message="Changes are saved straight away." />
    </Screen>
  );
}
