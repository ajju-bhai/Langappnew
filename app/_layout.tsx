import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Baloo2_500Medium, Baloo2_700Bold, Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { AppStoreProvider, useAppStore } from '@/state/AppStore';
import { useActiveProfile } from '@/state/hooks';
import { ThemeProvider, useTheme } from '@/design/theme';
import type { SchemePreference } from '@/design/theme';
import type { Track } from '@/design/tokens';
import { ToastProvider } from '@/components/Toast';
import { registerKidsIllustrations } from '@/ui/illustrations/kids';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
registerKidsIllustrations();

/** Profile fields the theme cares about. Read defensively: the state shape may gain or lose optional fields. */
interface ThemeProfileShape {
  track?: Track;
  prefs?: { theme?: SchemePreference; textScale?: number };
}

function Shell() {
  const theme = useTheme();
  const store = useAppStore() as unknown as { state?: { hydrated?: boolean } };
  const hydrated = store?.state?.hydrated ?? true;

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync().catch(() => undefined);
  }, [hydrated]);

  return (
    <View style={[styles.fill, { backgroundColor: theme.colors.bg }]}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }} />
    </View>
  );
}

/** Theme follows the active learner: track from profile, scheme and text size from prefs (defaults if missing). */
function ThemedApp() {
  const profile = useActiveProfile() as unknown as ThemeProfileShape | null;
  const track: Track = profile?.track ?? 'adult';
  return (
    <ThemeProvider track={track} schemePref={profile?.prefs?.theme ?? 'system'} textScale={profile?.prefs?.textScale ?? 1}>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    // Preload the icon font so every icon (settings gear, tab icons) is ready before the first screen shows.
    ...MaterialCommunityIcons.font,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Baloo2_500Medium,
    Baloo2_700Bold,
    Baloo2_800ExtraBold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  // If fonts fail to load we still render (system font fallback) rather than block the app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <AppStoreProvider>
          <ThemedApp />
        </AppStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
