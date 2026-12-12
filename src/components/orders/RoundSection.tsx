import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { activeQty } from '@/features/orders/orderLogic';
import { useT } from '@/i18n';
import { useWaiterName } from '@/stores/authStore';
import { spacing } from '@/theme/tokens';
import type { OrderRound } from '@/types';
import { formatTime } from '@/utils/time';
import { OrderLineCard } from './OrderLineCard';

interface RoundSectionProps {
  round: OrderRound;
  editable: boolean;
  onToggleServed: (lineId: string, served: boolean) => void;
  onAdjust: (lineId: string, delta: 1 | -1) => void;
  onCancel: (lineId: string) => void;
}

/** Active dishes of one round. Fully cancelled dishes are listed separately. */
export function RoundSection({ round, ...lineProps }: RoundSectionProps) {
  const t = useT();
  const waiterName = useWaiterName(round.waiterId);
  const lines = round.lines.filter((line) => activeQty(line) > 0);
  if (lines.length === 0) return null;
  return (
    <View style={styles.section}>
      <View>
        <View style={styles.heading}>
          <AppText variant="cardTitle" accessibilityRole="header">
            {t('Round {round} — {time}', {
              round: String(round.number).padStart(2, '0'),
              time: formatTime(round.placedAt),
            })}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {waiterName}
          </AppText>
        </View>
        {round.note ? (
          <AppText variant="caption" color="textSecondary">
            {t('Note: {note}', { note: round.note })}
          </AppText>
        ) : null}
      </View>
      {lines.map((line) => (
        <OrderLineCard key={line.id} line={line} orderedAt={round.placedAt} {...lineProps} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.sm },
});
