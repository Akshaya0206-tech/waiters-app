import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { DemoPill } from '@/components/common/DemoPill';
import { Banknote, CreditCard, QrCode as QrIcon, type LucideIcon } from '@/components/common/icons';
import { paymentLabel } from '@/features/orders/orderSelectors';
import { useT } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';
import type { Order, Paise, PaymentMethod } from '@/types';
import { formatMoney } from '@/utils/money';
import { QrCode } from './QrCode';
import { buildUpiLink, isDemoPayee } from './upiPayment';

const methods: { id: PaymentMethod; icon: LucideIcon }[] = [
  { id: 'CASH', icon: Banknote },
  { id: 'GPAY', icon: QrIcon },
  { id: 'CARD', icon: CreditCard },
];

interface PaymentOptionsProps {
  order: Order;
  totalPaise: Paise;
  selected: PaymentMethod | undefined;
  onSelect: (method: PaymentMethod) => void;
}

/** Cash, GPay or Card, with a QR code for GPay. */
export function PaymentOptions({ order, totalPaise, selected, onSelect }: PaymentOptionsProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  return (
    <>
      <View style={styles.methods} accessibilityRole="radiogroup">
        {methods.map(({ id, icon: Icon }) => {
          const active = id === selected;
          return (
            <Pressable
              key={id}
              onPress={() => onSelect(id)}
              accessibilityRole="radio"
              accessibilityLabel={paymentLabel(id)}
              accessibilityState={{ selected: active, checked: active }}
              style={[styles.method, active && styles.methodSelected]}>
              <Icon size={24} color={active ? colors.primary : colors.textSecondary} strokeWidth={1.75} />
              <AppText variant="label" color={active ? 'primary' : 'text'}>
                {paymentLabel(id)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {selected === 'GPAY' && (
        <View style={styles.qr}>
          <QrCode
            value={buildUpiLink(order, totalPaise)}
            // Small phones get a smaller code so all of it shows without scrolling.
            size={height < 640 ? 176 : 224}
            label={t('Payment QR code for {amount}', { amount: formatMoney(totalPaise) })}
          />
          {isDemoPayee() && <DemoPill label="Demo QR — dummy UPI ID" />}
          <AppText variant="caption" color="textSecondary" align="center">
            {t('This app cannot see GPay payments. Check that the money has arrived before you confirm.')}
          </AppText>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  methods: { flexDirection: 'row', gap: spacing.sm },
  method: {
    flex: 1,
    minHeight: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  methodSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  qr: { alignItems: 'center', gap: spacing.xs },
});
