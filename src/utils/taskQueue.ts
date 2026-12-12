/**
 * Runs async tasks strictly one after another. Every order change goes through
 * one queue, so rapid taps always act on the latest saved state instead of
 * overwriting each other.
 */
export function createTaskQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = tail.then(task, task);
    tail = run.catch(() => undefined);
    return run;
  };
}
