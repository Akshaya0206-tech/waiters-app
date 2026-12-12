import { StyleSheet, View } from 'react-native';
import { useT } from '@/i18n';
import { colors } from '@/theme/tokens';

/**
 * Standard Indian food mark. The shape differs as well as the colour: a disc
 * for vegetarian and a triangle for non-vegetarian.
 */
export function VegIndicator({ isVeg }: { isVeg: boolean }) {
  const t = useT();
  const color = isVeg ? colors.success : colors.error;
  return (
    <View
      style={[styles.box, { borderColor: color }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t(isVeg ? 'Vegetarian' : 'Non-vegetarian')}>
      <View style={isVeg ? [styles.disc, { backgroundColor: color }] : [styles.triangle, { borderBottomColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 16,
    height: 16,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  disc: { width: 7, height: 7, borderRadius: 4 },
  triangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
