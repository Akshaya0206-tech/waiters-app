import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BrandSplash } from '@/components/common/BrandSplash';
import { ErrorState } from '@/components/common/States';
import { ToastHost } from '@/components/common/Toast';
import { useBootstrap } from '@/hooks/useBootstrap';
import { colors } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();

/** Last resort for an unexpected crash. Saved orders are not affected. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <ErrorState
      title="Something went wrong"
      message="Your saved orders are still on this device. Try opening the screen again."
      action={{ label: 'Try again', onPress: () => void retry() }}
    />
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  // If a font fails to load, the system font is used instead.
  const fontsReady = fontsLoaded || fontError !== null;
  const { status, retry, erase } = useBootstrap();
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  useEffect(() => {
    if (fontsReady) SplashScreen.hide();
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style={splashDone ? 'dark' : 'light'} />
      {status === 'ready' && (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(waiter)" options={{ animation: 'fade' }} />
        </Stack>
      )}
      {status === 'error' && (
        <ErrorState
          title="Saved data could not be opened"
          message="Try again first. Restoring the demo data erases every order and draft on this device."
          action={{ label: 'Try again', onPress: retry }}
          secondaryAction={{ label: 'Restore demo data', onPress: erase }}
        />
      )}
      {!splashDone && <BrandSplash ready={status !== 'loading'} onFinished={finishSplash} />}
      <ToastHost />
    </SafeAreaProvider>
  );
}
