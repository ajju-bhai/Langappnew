import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../theme';

interface Props {
  /** Earned stars. */
  stars: number;
  max?: number;
  size?: number;
}

const STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z';

export function StarRow({ stars, max = 3, size = 28 }: Props) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`${stars} of ${max} stars`} style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: max }, (_, i) => (
        <Svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <Path d={STAR} fill={i < stars ? t.colors.star : t.colors.border} stroke={i < stars ? '#ca8a04' : '#d4d0e4'} strokeWidth={1} strokeLinejoin="round" />
        </Svg>
      ))}
    </View>
  );
}
