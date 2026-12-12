import { Text, type TextProps } from 'react-native';
import { useLanguage } from '@/i18n';
import { usePreferencesStore } from '@/stores/preferencesStore';
import {
  colors,
  fontFamily,
  LARGE_TEXT_SCALE,
  MAX_SYSTEM_FONT_SCALE,
  textMetrics,
  textVariants,
  type ColorName,
  type FontWeight,
  type TextVariantName,
} from '@/theme/tokens';
import type { Language } from '@/types';

export interface AppTextProps extends TextProps {
  variant?: TextVariantName;
  color?: ColorName;
  weight?: FontWeight;
  align?: 'left' | 'center' | 'right';
  /** Language of the text when it differs from the app, such as the brand name. */
  language?: Language;
}

/** All text goes through here so type styles and "Large text" stay consistent. */
export function AppText({ variant = 'body', color = 'text', weight, align, language, style, ...props }: AppTextProps) {
  const appLanguage = useLanguage();
  const textLanguage = language ?? appLanguage;
  const largeText = usePreferencesStore((state) => state.largeText);
  const scale = largeText ? LARGE_TEXT_SCALE : 1;
  const token = textVariants[variant];
  const { fontSize, lineHeight } = textMetrics(textLanguage, token.fontSize, token.lineHeight);
  return (
    <Text
      maxFontSizeMultiplier={MAX_SYSTEM_FONT_SCALE}
      {...props}
      style={[
        {
          color: colors[color],
          fontFamily: fontFamily[textLanguage][weight ?? token.weight],
          fontSize: fontSize * scale,
          lineHeight: lineHeight * scale,
          textAlign: align,
        },
        style,
        // Extra spacing would pull Tamil vowel signs away from their letters.
        textLanguage === 'ta' && { letterSpacing: 0 },
      ]}
    />
  );
}
