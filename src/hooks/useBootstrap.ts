import { useCallback, useEffect, useState } from 'react';
import { bootstrapApp, eraseAndRestart } from '@/features/app/appData';

export type BootstrapStatus = 'loading' | 'ready' | 'error';

/** Loads saved state once on start and offers recovery if that fails. */
export function useBootstrap() {
  const [status, setStatus] = useState<BootstrapStatus>('loading');

  const run = useCallback(
    (task: () => Promise<void>) =>
      task().then(
        () => setStatus('ready'),
        (error: unknown) => {
          console.error('Could not restore saved data', error);
          setStatus('error');
        },
      ),
    [],
  );

  useEffect(() => {
    void run(bootstrapApp);
  }, [run]);

  const restart = (task: () => Promise<void>) => {
    setStatus('loading');
    void run(task);
  };

  return { status, retry: () => restart(bootstrapApp), erase: () => restart(eraseAndRestart) };
}
