import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';

interface CardProps extends ViewProps {
  tone?: 'surface' | 'navy';
}

export function Card({ tone = 'surface', style, ...props }: CardProps) {
  return <View {...props} style={[styles.card, tone === 'navy' ? styles.navy : styles.surface, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg },
  surface: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  navy: { backgroundColor: colors.primary },
});
