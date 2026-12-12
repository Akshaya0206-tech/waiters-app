import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { Card } from '@/components/common/Card';
import { colors, radius, spacing } from '@/theme/tokens';

interface OrderFactsProps {
  tableId: string;
  facts: { label: string; value: string }[];
}

/** Table number beside the key details of an order. */
export function OrderFacts({ tableId, facts }: OrderFactsProps) {
  return (
    <Card style={styles.card}>
      <TableSquare tableId={tableId} size={64} />
      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.fact} accessible accessibilityLabel={`${fact.label}: ${fact.value}`}>
            <AppText variant="micro" weight="medium" color="textSecondary">
              {fact.label}
            </AppText>
            <AppText variant="label" numberOfLines={1}>
              {fact.value}
            </AppText>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function TableSquare({ tableId, size = 52 }: { tableId: string; size?: number }) {
  return (
    <View style={[styles.square, { width: size, height: size }]}>
      <AppText variant={size > 56 ? 'section' : 'cardTitle'} color="primary" maxFontSizeMultiplier={1.1}>
        {tableId}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  facts: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  fact: { width: '50%', paddingRight: spacing.sm },
  square: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
});
