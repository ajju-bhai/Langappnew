import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { UnitScreen } from '@/features/learn/screens/UnitScreen';

export default function Route() {
  const { unitId } = useLocalSearchParams<{ unitId: string }>();
  return <UnitScreen unitId={Array.isArray(unitId) ? unitId[0] ?? '' : unitId ?? ''} />;
}
