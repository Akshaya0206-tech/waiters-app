import { StyleSheet, View } from 'react-native';
import { useT, type PlainKey } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { FlaskConical } from './icons';

export function DemoPill({ label = 'Demo Mode' }: { label?: PlainKey }) {
  const t = useT();
  return (
    <View style={styles.pill}>
      <FlaskConical size={13} color={colors.textSecondary} />
      <AppText variant="micro" color="textSecondary">
        {t(label)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
