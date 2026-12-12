/**
 * English and Tamil text.
 *
 * Components call `useT()`, which also re-renders them when the language
 * changes. Anything outside a component uses `t()`.
 */
import { usePreferencesStore } from '@/stores/preferencesStore';
import type { Language } from '@/types';
import { ta } from './ta';

export const languages: { id: Language; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'ta', name: 'தமிழ்' },
];

export type MessageKey = keyof typeof ta;

type ParamNames<Key> = Key extends `${string}{${infer Name}}${infer Rest}` ? Name | ParamNames<Rest> : never;

type Args<Key> = [ParamNames<Key>] extends [never] ? [] : [params: Record<ParamNames<Key>, string | number>];

/** Messages without values to fill in. Use it to type labels kept in constants. */
export type PlainKey = { [Key in MessageKey]: [ParamNames<Key>] extends [never] ? Key : never }[MessageKey];

type Translate = <Key extends MessageKey>(key: Key, ...args: Args<Key>) => string;

const createTranslate =
  (language: Language): Translate =>
  (key, ...args) => {
    const params: Record<string, string | number> = args[0] ?? {};
    const text: string = language === 'ta' ? ta[key] : key;
    return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(params[name] ?? placeholder));
  };

const translators: Record<Language, Translate> = { en: createTranslate('en'), ta: createTranslate('ta') };

export const getLanguage = (): Language => usePreferencesStore.getState().language;
export const useLanguage = (): Language => usePreferencesStore((state) => state.language);

export const t: Translate = (key, ...args) => translators[getLanguage()](key, ...args);
export const useT = (): Translate => translators[useLanguage()];

/** Names in the data (dishes, categories, waiters). Falls back to the main name. */
export const localName = (entry: { name: string; nameTa?: string }): string =>
  (getLanguage() === 'ta' && entry.nameTa) || entry.name;

type Noun = 'item' | 'unsent item' | 'guest' | 'seat' | 'unfinished draft';

/** A count with its noun, such as "1 item" or "3 items". */
export const plural = (count: number, noun: Noun): string =>
  count === 1 ? t(`{count} ${noun}`, { count }) : t(`{count} ${noun}s`, { count });
