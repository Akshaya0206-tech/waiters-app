import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { colors } from '@/theme/tokens';

export const unstable_settings = { anchor: '(tabs)' };

/** Everything behind the demo sign-in. The tab bar is hidden on order screens. */
export default function WaiterLayout() {
  const signedIn = useAuthStore((state) => state.session !== null);
  if (!signedIn) return <Redirect href="/login" />;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="table/[tableId]/menu" />
      <Stack.Screen name="table/[tableId]/cart" />
      <Stack.Screen name="order/[id]/index" />
      <Stack.Screen name="order/[id]/bill" />
      <Stack.Screen name="order/[id]/complete" options={{ animation: 'fade' }} />
    </Stack>
  );
}
