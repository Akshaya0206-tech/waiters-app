import type { TextStyle } from 'react-native';

/** Android selects custom font weights by family name, not by `fontWeight`. */
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export type FontWeight = keyof typeof fontFamily;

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
