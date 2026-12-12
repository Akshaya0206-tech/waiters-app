import { Redirect } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';

/** Entry point. The branded splash is drawn over this by the root layout. */
export default function Index() {
  const signedIn = useAuthStore((state) => state.session !== null);
  return <Redirect href={signedIn ? '/tables' : '/login'} />;
}
