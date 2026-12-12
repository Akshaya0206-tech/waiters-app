export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  sheet: 24,
  pill: 999,
} as const;

export const sizes = {
  /** Minimum comfortable touch target. */
  touch: 48,
  /** Touch area of quantity plus / minus buttons. */
  stepper: 52,
  button: 54,
  /** Content never grows wider than this on tablets. */
  maxContentWidth: 720,
} as const;
