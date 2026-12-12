import { useRouter } from 'expo-router';
import { ErrorState } from '@/components/common/States';

export default function NotFound() {
  const router = useRouter();
  return (
    <ErrorState
      title="Screen not found"
      message="This link does not match a screen in the app."
      action={{ label: 'Go to tables', onPress: () => router.replace('/') }}
    />
  );
}
