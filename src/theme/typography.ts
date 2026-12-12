import type { TextStyle } from 'react-native';
import type { Language } from '@/types';

/** Android selects custom font weights by family name, not by `fontWeight`. */
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export const fontFamily: Record<Language, Record<FontWeight, string>> = {
  en: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
  },
  // Covers Tamil and Latin, so dish codes and prices match the words around them.
  ta: {
    regular: 'HindMadurai_400Regular',
    medium: 'HindMadurai_500Medium',
    semibold: 'HindMadurai_600SemiBold',
    bold: 'HindMadurai_700Bold',
  },
};

/** Tamil words run longer, and their marks need more height, than English. */
const TAMIL_SIZE = 0.94;
const TAMIL_LINE_HEIGHT = 1.46;

export function textMetrics(language: Language, fontSize: number, lineHeight: number) {
  if (language === 'en') return { fontSize, lineHeight };
  const size = fontSize * TAMIL_SIZE;
  return { fontSize: size, lineHeight: Math.max(lineHeight, size * TAMIL_LINE_HEIGHT) };
}

interface TextVariant {
  fontSize: number;
  lineHeight: number;
  weight: FontWeight;
  letterSpacing?: TextStyle['letterSpacing'];
}

export const textVariants = {
  amount: { fontSize: 24, lineHeight: 30, weight: 'bold' },
  screenTitle: { fontSize: 24, lineHeight: 30, weight: 'bold' },
  section: { fontSize: 18, lineHeight: 24, weight: 'bold' },
  cardTitle: { fontSize: 16, lineHeight: 22, weight: 'bold' },
  dish: { fontSize: 16, lineHeight: 21, weight: 'semibold' },
  body: { fontSize: 15, lineHeight: 22, weight: 'regular' },
  label: { fontSize: 14, lineHeight: 20, weight: 'semibold' },
  caption: { fontSize: 13, lineHeight: 18, weight: 'medium' },
  micro: { fontSize: 12, lineHeight: 16, weight: 'semibold' },
  button: { fontSize: 16, lineHeight: 22, weight: 'bold' },
} as const satisfies Record<string, TextVariant>;

export type TextVariantName = keyof typeof textVariants;

/** Applied on top of the system font scale when "Large text" is on. */
export const LARGE_TEXT_SCALE = 1.15;
export const MAX_SYSTEM_FONT_SCALE = 1.3;
