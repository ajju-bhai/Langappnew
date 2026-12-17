import React from 'react';
import { DailyLimitGuard } from '@/features/parent/DailyLimitGuard';
import { MatchScreen } from '@/features/play/MatchScreen';

/** Quick match (kids) / Speed round (teens and adults). Kids' daily time limit applies here too. */
export default function Route() {
  return (
    <DailyLimitGuard>
      <MatchScreen />
    </DailyLimitGuard>
  );
}
