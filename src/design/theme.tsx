import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { buildTheme, normaliseTextScale, resolveScheme, type Scheme, type Theme, type Track } from './tokens';

export type SchemePreference = 'system' | 'light' | 'dark';

export interface ThemeProviderProps {
  /** Learner track. Drives accent colours, type scale and radii. Defaults to 'adult'. */
  track?: Track;
  /** The stored preference (profile.prefs.theme). 'system' follows the OS. */
  schemePref?: SchemePreference;
  /** Hard override of the resolved scheme (used by the dev gallery). Wins over schemePref. */
  scheme?: Scheme;
  /** profile.prefs.textScale: 1 | 1.15 | 1.3. */
  textScale?: number;
  /** Language being learned ('en', 'fr', 'hi', 'ta', 'de'). French, Hindi, Tamil and German get their own colourful hero and unit colours. */
  lang?: string;
  children: React.ReactNode;
}

const defaultTheme = buildTheme({ track: 'adult', scheme: 'light' });
const ThemeContext = createContext<Theme>(defaultTheme);

export function ThemeProvider({ track = 'adult', schemePref = 'system', scheme, textScale = 1, lang = 'en', children }: ThemeProviderProps) {
  const system = useColorScheme();
  const resolved: Scheme = scheme ?? resolveScheme(schemePref, system === 'dark' ? 'dark' : system === 'light' ? 'light' : null);
  const scale = normaliseTextScale(textScale);
  const theme = useMemo(() => buildTheme({ track, scheme: resolved, textScale: scale, lang }), [track, resolved, scale, lang]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** The fully resolved theme for the current track, scheme and text scale. */
export function useTheme(): Theme {
  return useContext(ThemeContext);
}
