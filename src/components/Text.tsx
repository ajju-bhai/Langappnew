import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../design/theme';
import type { ColorRoles, TypeRole } from '../design/tokens';

export interface TextProps extends RNTextProps {
  /** Typographic variant from the theme type scale. Default 'body'. */
  variant?: TypeRole;
  /** A ColorRoles key or a resolved colour string. Default theme text colour. */
  color?: keyof ColorRoles | (string & {});
  align?: 'left' | 'center' | 'right';
}

const COMPACT: TypeRole[] = ['label', 'caption', 'overline'];

/** Themed text. All copy in the app should go through this component. */
export function Text({ variant = 'body', color, align, style, maxFontSizeMultiplier, ...rest }: TextProps) {
  const theme = useTheme();
  const token = theme.type[variant];
  const resolved = color === undefined ? theme.colors.text : color in theme.colors ? theme.colors[color as keyof ColorRoles] : color;
  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? (COMPACT.includes(variant) ? theme.a11y.maxFontSizeMultiplier : undefined)}
      style={[token, { color: resolved }, align ? { textAlign: align } : null, style]}
      {...rest}
    />
  );
}
