import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from './theme';
import type { Theme } from './tokens';

/** Convenience destructuring of the current theme. Equivalent to `useTheme()` fields. */
export function useThemeTokens() {
  const t = useTheme();
  return {
    theme: t,
    colors: t.colors,
    type: t.type,
    spacing: t.spacing,
    radius: t.radius,
    elevation: t.elevation,
    motion: t.motion,
    a11y: t.a11y,
    isKids: t.isKids,
    isDark: t.isDark,
    minTarget: t.minTarget,
  };
}

/**
 * Memoised themed StyleSheet.
 * const styles = useThemedStyles((t) => ({ box: { backgroundColor: t.colors.surface, padding: t.spacing.base } }));
 */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(factory: (t: Theme) => T): T {
  const t = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => StyleSheet.create(factory(t)), [t]);
}
