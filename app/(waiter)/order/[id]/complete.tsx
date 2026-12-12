import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { BottomBar } from '@/components/common/BottomBar';
import { PrimaryButton, SecondaryButton } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Sparkles } from '@/components/common/icons';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { ErrorState } from '@/components/common/States';
import { SuccessAnimation } from '@/components/common/SuccessAnimation';
import { awaitsTableRelease, summarizeOrder } from '@/features/orders/orderLogic';
import { formatOrderNumber, paymentLabel } from '@/features/orders/orderSelectors';
import { startCleaning } from '@/features/tables/tableActions';
import { useT } from '@/i18n';
import { useOrder } from '@/stores/orderStore';
import { showToast } from '@/stores/toastStore';
import { colors, spacing } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';
import { formatMoney } from '@/utils/money';
import { formatTime } from '@/utils/time';

/** Confirmation after a simulated bill, and the start of cleaning the table. */
export default function OrderCompleteScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const order = useOrder(id);
  const returnToTables = () => router.dismissTo('/tables');

  if (!order || order.closedAt === null) {
    return (
      <ErrorState
        title={t('Order not completed')}
        message={t('This order is still open or no longer exists.')}
        action={{ label: t('Return to Tables'), onPress: returnToTables }}
      />
    );
  }

  const canStartCleaning = awaitsTableRelease(order) && !order.cleaningStartedAt;

  const clean = async () => {
    const result = await startCleaning(order.id);
    if (!result.ok) {
      haptics.error();
      showToast(result.error, 'error');
      return;
    }
    haptics.success();
    showToast(t('Table {table} is being cleaned.', { table: order.tableId }));
    returnToTables();
  };

  const details = [
    { label: t('Table'), value: order.tableId },
    { label: t('Order'), value: formatOrderNumber(order.number) },
    ...(order.paymentMethod ? [{ label: t('Payment'), value: paymentLabel(order.paymentMethod) }] : []),
    { label: t('Completed'), value: formatTime(order.closedAt) },
  ];

  return (
    <ScreenContainer>
      <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
        <SuccessAnimation size={96} />
        <View style={styles.heading}>
          <AppText variant="screenTitle" accessibilityRole="header">
            {t('Order completed')}
          </AppText>
          <AppText color="textSecondary" align="center">
            {t('Simulated billing — payment recorded on this device only.')}
          </AppText>
        </View>
        <Card style={styles.card}>
          <View style={styles.amount}>
            <AppText variant="caption" color="textSecondary">
              {t('Estimated total')}
            </AppText>
            <AppText variant="amount">{formatMoney(summarizeOrder(order).totalPaise)}</AppText>
          </View>
          {details.map((detail) => (
            <View key={detail.label} style={styles.detail}>
              <AppText color="textSecondary">{detail.label}</AppText>
              <AppText variant="label">{detail.value}</AppText>
            </View>
          ))}
        </Card>
      </ScrollView>
      <BottomBar>
        {canStartCleaning ? (
          <>
            <AppText variant="caption" color="textSecondary" align="center">
              {t('Clean table {table} before seating new guests.', { table: order.tableId })}
            </AppText>
            <PrimaryButton label={t('Start Cleaning')} icon={Sparkles} onPress={() => void clean()} />
            <SecondaryButton label={t('Return to Tables')} onPress={returnToTables} />
          </>
        ) : (
          <PrimaryButton label={t('Return to Tables')} onPress={returnToTables} />
        )}
      </BottomBar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.xl },
  heading: { alignItems: 'center', gap: spacing.xs },
  card: { width: '100%', maxWidth: 400, gap: spacing.md },
  amount: {
    alignItems: 'center',
    paddingBottom: spacing.lg,
    marginBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detail: { flexDirection: 'row', justifyContent: 'space-between' },
});
