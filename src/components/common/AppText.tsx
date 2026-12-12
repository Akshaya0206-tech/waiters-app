import { Text, type TextProps } from 'react-native';
import { usePreferencesStore } from '@/stores/preferencesStore';
import {
  colors,
  fontFamily,
  LARGE_TEXT_SCALE,
  MAX_SYSTEM_FONT_SCALE,
  textVariants,
  type ColorName,
  type FontWeight,
  type TextVariantName,
} from '@/theme/tokens';

export interface AppTextProps extends TextProps {
  variant?: TextVariantName;
  color?: ColorName;
  weight?: FontWeight;
  align?: 'left' | 'center' | 'right';
}

/** All text goes through here so type styles and "Large text" stay consistent. */
export function AppText({ variant = 'body', color = 'text', weight, align, style, ...props }: AppTextProps) {
  const largeText = usePreferencesStore((state) => state.largeText);
  const scale = largeText ? LARGE_TEXT_SCALE : 1;
  const token = textVariants[variant];
  return (
    <Text
      maxFontSizeMultiplier={MAX_SYSTEM_FONT_SCALE}
      {...props}
      style={[
        {
          color: colors[color],
          fontFamily: fontFamily[weight ?? token.weight],
          fontSize: token.fontSize * scale,
          lineHeight: token.lineHeight * scale,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}
