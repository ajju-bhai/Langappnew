import React from 'react';
import { ThemeProvider } from '@/design/theme';
import { usePrefs } from '@/state/hooks';

/**
 * The grown-up screens use the calmer "pro" look even though the learner is a child: small print, normal
 * controls and the family's chosen text size and light/dark setting.
 */
export function ParentTheme({ children }: { children: React.ReactNode }) {
  const { prefs } = usePrefs();
  return (
    <ThemeProvider track="adult" schemePref={prefs.theme} textScale={prefs.textScale}>
      {children}
    </ThemeProvider>
  );
}
