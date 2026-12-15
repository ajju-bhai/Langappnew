import React from 'react';
import { Text } from './Text';

/**
 * A bottom tab label that always fits its tab: one line, shrinking a little before it would be cut, and growing with
 * the phone's font size only up to 1.15x. Keep tab titles to one short word.
 */
export function TabLabel({ label, color, kids = false }: { label: string; color: string; kids?: boolean }) {
  return (
    <Text
      variant="label"
      color={color}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.75}
      maxFontSizeMultiplier={1.15}
      align="center"
      style={{ fontSize: kids ? 15 : 12, lineHeight: kids ? 20 : 16, marginTop: 2, paddingHorizontal: 2 }}
    >
      {label}
    </Text>
  );
}
