import type { Waiter } from '@/types';

export const mockWaiters: Waiter[] = [
  { id: 'waiter-ravi', name: 'Ravi', nameTa: 'ரவி', staffId: 'W001', role: 'Waiter' },
  { id: 'waiter-arun', name: 'Arun', nameTa: 'அருண்', staffId: 'W002', role: 'Waiter' },
  { id: 'waiter-kumar', name: 'Kumar', nameTa: 'குமார்', staffId: 'W003', role: 'Waiter' },
  { id: 'waiter-suresh', name: 'Suresh', nameTa: 'சுரேஷ்', staffId: 'W004', role: 'Waiter' },
];

/** Shared demo PIN. This is not a security credential. */
export const DEMO_PIN = '2580';

export const mockPins: Record<string, string> = Object.fromEntries(
  mockWaiters.map((waiter) => [waiter.id, DEMO_PIN]),
);
