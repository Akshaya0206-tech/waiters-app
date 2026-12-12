import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { useT } from '@/i18n';
import { colors, spacing } from '@/theme/tokens';

interface TableOverviewCardProps {
  total: number;
  available: number;
  active: number;
}

export function TableOverviewCard({ total, available, active }: TableOverviewCardProps) {
  const t = useT();
  const stats = [
    { label: t('Total tables'), value: total },
    { label: t('Available'), value: available },
    { label: t('Active'), value: active },
  ];
  return (
    <Card tone="navy" style={styles.card}>
      {stats.map((stat, index) => (
        <View
          key={stat.label}
          style={[styles.stat, index > 0 && styles.divided]}
          accessible
          accessibilityLabel={`${stat.label}: ${stat.value}`}>
          <AppText variant="amount" color="textOnPrimary">
            {stat.value}
          </AppText>
          <AppText variant="caption" color="textOnPrimaryMuted">
            {stat.label}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', paddingHorizontal: 0 },
  stat: { flex: 1, paddingHorizontal: spacing.md, gap: 2 },
  divided: { borderLeftWidth: 1, borderLeftColor: colors.trackOnPrimary },
});
