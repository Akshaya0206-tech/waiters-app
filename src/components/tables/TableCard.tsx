import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { UserRound, Users } from '@/components/common/icons';
import { tableStatusStyles } from '@/components/common/StatusBadge';
import { plural, useLanguage, useT } from '@/i18n';
import { useWaiterName } from '@/stores/authStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { RestaurantTable, TableStatus } from '@/types';
import { TableIllustration } from './TableIllustration';

interface TableCardProps {
  table: RestaurantTable;
  status: TableStatus;
  /** Time in the current visit, or since it was paid or cleaning began. */
  elapsed?: string;
  /** Waiter who is handling the table's order. */
  waiterId?: string;
  /** Highlights tables of the signed-in waiter. */
  isMine: boolean;
  /** Items waiting in an unfinished draft. */
  draftQty: number;
  width: number;
  onPress: (tableId: string) => void;
}

export const TableCard = memo(function TableCard({
  table,
  status,
  elapsed,
  waiterId,
  isMine,
  draftQty,
  width,
  onPress,
}: TableCardProps) {
  const t = useT();
  const language = useLanguage();
  const waiterName = useWaiterName(waiterId ?? '');
  const style = tableStatusStyles[status];
  const isAvailable = status === 'AVAILABLE';
  const detail = draftQty > 0 ? t('Draft · {count}', { count: draftQty }) : elapsed;
  const accessibilityLabel = [
    t('Table {table}', { table: table.label }),
    plural(table.seats, 'seat'),
    t(style.label),
    elapsed,
    waiterId && (isMine ? t('handled by you') : t('handled by {name}', { name: waiterName })),
    draftQty > 0 ? t('unfinished draft with {items}', { items: plural(draftQty, 'item') }) : undefined,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={() => onPress(table.id)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.card,
        {
          width,
          backgroundColor: isAvailable ? colors.surface : colors[style.background],
          borderColor: isAvailable ? colors.border : colors[style.background],
        },
        pressed && styles.pressed,
      ]}>
      <View style={styles.top}>
        <AppText variant="cardTitle" maxFontSizeMultiplier={1.1}>
          {table.label}
        </AppText>
        <View style={styles.seats}>
          <Users size={12} color={colors.textSecondary} strokeWidth={2.25} />
          <AppText variant="micro" color="textSecondary" maxFontSizeMultiplier={1.1}>
            {table.seats}
          </AppText>
        </View>
      </View>
      <TableIllustration
        seats={table.seats}
        color={colors[style.accent]}
        fill={isAvailable ? colors.successBackground : colors.surface}
        width={Math.min(72, width - 28)}
      />
      <View style={styles.bottom}>
        <AppText
          variant="micro"
          weight="bold"
          color={style.text}
          align="center"
          // Tamil statuses are longer and wrap between words.
          numberOfLines={language === 'ta' ? 2 : 1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.1}>
          {t(style.label)}
        </AppText>
        <AppText
          variant="micro"
          weight="medium"
          color={draftQty > 0 ? 'warning' : 'textSecondary'}
          align="center"
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}>
          {detail ?? ' '}
        </AppText>
        <View style={styles.waiter}>
          {waiterId && (
            <UserRound size={12} color={isMine ? colors.primary : colors.textSecondary} strokeWidth={2.25} />
          )}
          <AppText
            variant="micro"
            weight={isMine ? 'bold' : 'medium'}
            color={isMine ? 'primary' : 'textSecondary'}
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={styles.waiterName}>
            {waiterId ? waiterName : ' '}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  pressed: { opacity: 0.7 },
  top: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seats: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  // Slightly wider than the rest of the card, so long Tamil words stay whole on small phones.
  bottom: { alignSelf: 'stretch', gap: 1, marginHorizontal: -6 },
  waiter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  waiterName: { flexShrink: 1 },
});
