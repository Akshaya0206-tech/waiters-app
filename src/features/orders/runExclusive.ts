import { t } from '@/i18n';
import type { Result } from '@/types';
import { createTaskQueue } from '@/utils/taskQueue';
import { OrderRuleError } from './orderLogic';

const enqueue = createTaskQueue();

/**
 * Runs an order change after all earlier ones finish and turns failures into a
 * message for the waiter. Keeps rapid taps and double submits consistent.
 */
export async function runExclusive<T>(task: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await enqueue(task) };
  } catch (error) {
    if (error instanceof OrderRuleError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: t('Something went wrong. Please try again.') };
  }
}
