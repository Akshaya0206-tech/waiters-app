import { useRouter } from 'expo-router';
import { ErrorState } from '@/components/common/States';
import { useT } from '@/i18n';

export default function NotFound() {
  const t = useT();
  const router = useRouter();
  return (
    <ErrorState
      title={t('Screen not found')}
      message={t('This link does not match a screen in the app.')}
      action={{ label: t('Go to tables'), onPress: () => router.replace('/') }}
    />
  );
}
