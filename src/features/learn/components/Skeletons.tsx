import React from 'react';
import { View } from 'react-native';
import { Card, Skeleton, useTheme } from './ui';

export function HomeSkeleton() {
  const theme = useTheme();
  return (
    <View accessibilityLabel="Loading" style={{ gap: theme.layout.cardGap }}>
      <Card variant="filled" padding="lg" style={{ gap: theme.spacing.md }}>
        <View style={{ flexDirection: 'row', gap: theme.spacing.base, alignItems: 'center' }}>
          <Skeleton circle height={72} />
          <View style={{ flex: 1, gap: theme.spacing.sm }}>
            <Skeleton width="40%" height={12} />
            <Skeleton height={20} />
            <Skeleton width="70%" height={14} />
          </View>
        </View>
        <Skeleton height={48} radius={theme.radius.md} />
      </Card>
      <View style={{ flexDirection: 'row', gap: theme.layout.cardGap }}>
        <Skeleton height={120} radius={theme.radius.lg} style={{ flex: 1 }} width="48%" />
        <Skeleton height={120} radius={theme.radius.lg} style={{ flex: 1 }} width="48%" />
      </View>
      <Skeleton height={72} radius={theme.radius.lg} />
      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <Skeleton width={116} height={96} radius={theme.radius.lg} />
        <Skeleton width={116} height={96} radius={theme.radius.lg} />
        <Skeleton width={116} height={96} radius={theme.radius.lg} />
      </View>
    </View>
  );
}

export function ListSkeleton({ rows = 4, height = 88 }: { rows?: number; height?: number }) {
  const theme = useTheme();
  return (
    <View accessibilityLabel="Loading" style={{ gap: theme.layout.cardGap }}>
      <Skeleton height={theme.minTarget + 16} radius={theme.radius.md} />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height={height} radius={theme.radius.lg} />
      ))}
    </View>
  );
}
