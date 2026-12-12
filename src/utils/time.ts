import { getLanguage, t } from '@/i18n';
import type { Language, Timestamp } from '@/types';

const MONTHS: Record<Language, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ta: ['ஜன.', 'பிப்.', 'மார்ச்', 'ஏப்.', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக.', 'செப்.', 'அக்.', 'நவ.', 'டிச.'],
};
const DAYS: Record<Language, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
};
const monthName = (date: Date) => MONTHS[getLanguage()][date.getMonth()];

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
  return `${date.getDate()} ${monthName(date)} ${date.getFullYear()}`;
}

export function formatLongDate(at: Timestamp): string {
  const date = new Date(at);
  return `${DAYS[getLanguage()][date.getDay()]}, ${date.getDate()} ${monthName(date)}`;
}

/** Elapsed time such as "Just now", "24 min" or "1 h 05 min". */
export function formatElapsed(from: Timestamp, to: Timestamp): string {
  const minutes = Math.max(0, Math.floor((to - from) / MINUTE));
  if (minutes < 1) return t('Just now');
  if (minutes < 60) return t('{minutes} min', { minutes });
  return t('{hours} h {minutes} min', {
    hours: Math.floor(minutes / 60),
    minutes: String(minutes % 60).padStart(2, '0'),
  });
}

export function getGreeting(at: Timestamp): string {
  const hour = new Date(at).getHours();
  if (hour >= 5 && hour < 12) return t('Good morning');
  if (hour >= 12 && hour < 17) return t('Good afternoon');
  return t('Good evening');
}

/** Whole calendar days between a timestamp and now: 0 = today, 1 = yesterday. */
export function daysAgo(at: Timestamp, now: Timestamp): number {
  const startOfDay = (value: Timestamp) => {
    const date = new Date(value);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  };
  return Math.round((startOfDay(now) - startOfDay(at)) / (24 * HOUR));
}
