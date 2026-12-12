export { colors, type ColorName } from './colors';
export { radius, sizes, spacing } from './spacing';
export {
  fontFamily,
  LARGE_TEXT_SCALE,
  MAX_SYSTEM_FONT_SCALE,
  textMetrics,
  textVariants,
  type FontWeight,
  type TextVariantName,
} from './typography';

/** Durations in milliseconds. Kept short so motion never delays service. */
export const motion = {
  fast: 140,
  base: 220,
  slow: 320,
} as const;
