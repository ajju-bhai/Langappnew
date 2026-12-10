import React, { createContext, useContext } from 'react';

export interface Theme {
  name: 'kids' | 'adult';
  colors: {
    bg: string;
    bgAlt: string;
    surface: string;
    ink: string;
    inkMuted: string;
    primary: string;
    primaryShadow: string;
    onPrimary: string;
    secondary: string;
    secondaryShadow: string;
    success: string;
    successShadow: string;
    danger: string;
    border: string;
    deep: string;
    star: string;
  };
  fonts: {
    /** Display / headings. */
    heading: string;
    headingBold: string;
    body: string;
    bodyMedium: string;
    bodyBold: string;
  };
  radius: { sm: number; md: number; lg: number; pill: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  /** Minimum touch target in dp. */
  minTouch: number;
  /** Base text sizes. */
  text: { caption: number; body: number; title: number; display: number };
}

export const kidsTheme: Theme = {
  name: 'kids',
  colors: {
    bg: '#fff7ed',
    bgAlt: '#bae6fd', // sky
    surface: '#ffffff',
    ink: '#3b2a1a',
    inkMuted: '#7c6a58',
    primary: '#f97316',
    primaryShadow: '#c2410c',
    onPrimary: '#ffffff',
    secondary: '#7c3aed',
    secondaryShadow: '#5b21b6',
    success: '#22c55e',
    successShadow: '#15803d',
    danger: '#ef4444',
    border: '#fed7aa',
    deep: '#3b0764',
    star: '#facc15',
  },
  fonts: {
    heading: 'Baloo2_700Bold',
    headingBold: 'Baloo2_800ExtraBold',
    body: 'Baloo2_500Medium',
    bodyMedium: 'Baloo2_600SemiBold',
    bodyBold: 'Baloo2_700Bold',
  },
  radius: { sm: 12, md: 20, lg: 28, pill: 999 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  minTouch: 64,
  text: { caption: 16, body: 20, title: 28, display: 44 },
};

export const adultTheme: Theme = {
  name: 'adult',
  colors: {
    bg: '#f8f7fc',
    bgAlt: '#ede9fe',
    surface: '#ffffff',
    ink: '#1c1830',
    inkMuted: '#6b6785',
    primary: '#7c3aed',
    primaryShadow: '#5b21b6',
    onPrimary: '#ffffff',
    secondary: '#3b0764',
    secondaryShadow: '#2e0550',
    success: '#16a34a',
    successShadow: '#15803d',
    danger: '#dc2626',
    border: '#e4e0f2',
    deep: '#3b0764',
    star: '#f59e0b',
  },
  fonts: {
    heading: 'SpaceGrotesk_700Bold',
    headingBold: 'SpaceGrotesk_700Bold',
    body: 'Inter_400Regular',
    bodyMedium: 'Inter_500Medium',
    bodyBold: 'Inter_600SemiBold',
  },
  radius: { sm: 8, md: 14, lg: 20, pill: 999 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  minTouch: 48,
  text: { caption: 13, body: 16, title: 22, display: 32 },
};

const ThemeContext = createContext<Theme>(adultTheme);

export function ThemeProvider({ theme, children }: { theme: Theme; children: React.ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}

export function themeForTrack(track: 'kids' | 'teen' | 'adult' | undefined): Theme {
  return track === 'kids' ? kidsTheme : adultTheme;
}
