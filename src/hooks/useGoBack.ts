import { useRouter, type Href } from 'expo-router';
import { useCallback } from 'react';

/** Goes back, or to a sensible screen when there is no history. */
export function useGoBack(fallback: Href = '/tables') {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [fallback, router]);
}
