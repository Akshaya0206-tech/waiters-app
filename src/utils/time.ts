import type { Timestamp } from '@/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export function formatTime(at: Timestamp): string {
  const date = new Date(at);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

export function formatDate(at: Timestamp): string {
  const date = new Date(at);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatLongDate(at: Timestamp): string {
  const date = new Date(at);
  return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** Elapsed time such as "Just now", "24 min" or "1 h 05 min". */
export function formatElapsed(from: Timestamp, to: Timestamp): string {
  const minutes = Math.max(0, Math.floor((to - from) / MINUTE));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

export function getGreeting(at: Timestamp): string {
  const hour = new Date(at).getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Whole calendar days between a timestamp and now: 0 = today, 1 = yesterday. */
export function daysAgo(at: Timestamp, now: Timestamp): number {
  const startOfDay = (value: Timestamp) => {
    const date = new Date(value);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  };
  return Math.round((startOfDay(now) - startOfDay(at)) / (24 * HOUR));
}
