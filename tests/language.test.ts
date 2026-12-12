import { filterMenu, orderedDishName } from '@/features/menu/menuLogic';
import { localName, plural, t } from '@/i18n';
import { ta } from '@/i18n/ta';
import { menuCategories, mockMenuItems } from '@/mocks/menu';
import { mockWaiters } from '@/mocks/waiters';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { getInitials } from '@/utils/text';
import { findLine, placeOrder, restartApp, signedInApp } from './helpers';

const setLanguage = (language: 'en' | 'ta') => usePreferencesStore.getState().setPreference('language', language);
const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
const tamilScript = /[஀-௿]/;

/** Written in Latin letters in Tamil too. */
const sameInBoth = ['GPay'];

beforeEach(() => signedInApp());
afterEach(() => setLanguage('en'));

describe('Tamil text', () => {
  it.each(Object.entries(ta))('"%s" is translated and keeps its values', (english, tamil) => {
    expect(placeholders(tamil)).toEqual(placeholders(english));
    if (!sameInBoth.includes(english)) expect(tamil).toMatch(tamilScript);
  });

  it('names every dish, category and waiter', () => {
    for (const entry of [...mockMenuItems, ...menuCategories, ...mockWaiters]) {
      expect(entry.nameTa).toMatch(tamilScript);
    }
  });
});

describe('switching language', () => {
  it('starts in English and changes messages, counts and names', () => {
    const [waiter] = mockWaiters;
    expect(t('Place Order')).toBe('Place Order');
    expect(plural(1, 'item')).toBe('1 item');
    expect(plural(2, 'item')).toBe('2 items');

    setLanguage('ta');
    expect(t('Place Order')).toBe(ta['Place Order']);
    expect(plural(2, 'item')).toMatch(tamilScript);
    expect(localName(waiter!)).toBe(waiter!.nameTa);
  });

  it('shows orders taken in English with Tamil dish names', async () => {
    const order = await placeOrder('T05', { CB01: 2 });
    const line = findLine(order, 'CB01');
    expect(orderedDishName(line)).toBe('Chicken Biryani');
    setLanguage('ta');
    expect(orderedDishName(line)).toBe('சிக்கன் பிரியாணி');
  });

  it('keeps Tamil vowel signs on avatar initials', () => {
    expect(getInitials('Ravi')).toBe('RA');
    expect(getInitials('ரவி')).toBe('ர');
    expect(getInitials('குமார்')).toBe('கு');
  });

  it('is remembered after a restart', async () => {
    setLanguage('ta');
    await restartApp();
    expect(usePreferencesStore.getState().language).toBe('ta');
  });

  it('finds dishes typed in either script', () => {
    const codes = (search: string) =>
      filterMenu(mockMenuItems, { mealType: 'LUNCH', filter: 'all', vegOnly: false, search })
        .map((item) => item.code)
        .sort();
    expect(codes('பிரியாணி')).toEqual(['CB01', 'EB01', 'MB01', 'VB01']);
    expect(codes('biryani')).toEqual(codes('பிரியாணி'));
  });
});
