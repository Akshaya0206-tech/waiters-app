import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PIN_LENGTH, PinPad, type PinStatus } from '@/components/auth/PinPad';
import { WaiterProfileCard } from '@/components/auth/WaiterProfileCard';
import { AppText } from '@/components/common/AppText';
import { BottomSheet, SheetBody } from '@/components/common/BottomSheet';
import { BrandMark } from '@/components/common/BrandMark';
import { DemoPill } from '@/components/common/DemoPill';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { startSession, verifyPin } from '@/features/auth/authActions';
import { localName, useT } from '@/i18n';
import { useAuthStore } from '@/stores/authStore';
import { colors, spacing } from '@/theme/tokens';
import type { Waiter } from '@/types';
import { haptics } from '@/utils/haptics';

/** Long enough to register the green confirmation, short enough not to wait. */
const SUCCESS_PAUSE_MS = 320;

export default function LoginScreen() {
  const t = useT();
  const waiters = useAuthStore((state) => state.waiters);
  const [selected, setSelected] = useState<Waiter | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');

  const openPin = (waiter: Waiter) => {
    haptics.select();
    setSelected(waiter);
    setPin('');
    setStatus('idle');
    setSheetOpen(true);
  };
  const closePin = useCallback(() => setSheetOpen(false), []);

  const changePin = async (value: string) => {
    setPin(value);
    setStatus('idle');
    if (value.length < PIN_LENGTH || !selected) return;
    setStatus('checking');
    if (await verifyPin(selected.id, value)) {
      setStatus('success');
      haptics.success();
      setTimeout(() => startSession(selected.id), SUCCESS_PAUSE_MS);
    } else {
      setStatus('error');
      setPin('');
      haptics.error();
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <BrandMark size={44} />
          <View>
            <AppText variant="section" color="primary" language="en" style={styles.name}>
              MANI’S
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {t('Staff Workspace')}
            </AppText>
          </View>
        </View>

        <LanguageSwitch />

        <View style={styles.heading}>
          <AppText variant="screenTitle" accessibilityRole="header">
            {t('Welcome back!')}
          </AppText>
          <AppText color="textSecondary">{t('Select your profile to start serving.')}</AppText>
        </View>

        <View style={styles.grid}>
          {waiters.map((waiter) => (
            <WaiterProfileCard
              key={waiter.id}
              waiter={waiter}
              selected={selected?.id === waiter.id}
              onPress={() => openPin(waiter)}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <DemoPill label="Demo authentication" />
          <AppText variant="caption" color="textSecondary" align="center">
            {t('The demo PIN for every profile is 2580.')}
            {'\n'}
            {t('It is not a production credential.')}
          </AppText>
        </View>
      </ScrollView>

      <BottomSheet
        visible={sheetOpen}
        onClose={closePin}
        title={t('Hi, {name}', { name: selected ? localName(selected) : '' })}
        subtitle={t('{staffId} · Enter your 4-digit PIN', { staffId: selected?.staffId ?? '' })}>
        <SheetBody>
          <PinPad value={pin} status={status} onChange={(value) => void changePin(value)} />
          <AppText
            variant="label"
            align="center"
            color={status === 'error' ? 'error' : 'success'}
            accessibilityLiveRegion="polite"
            style={styles.message}>
            {status === 'error'
              ? t('Incorrect PIN. Please try again.')
              : status === 'success'
                ? t('Signed in')
                : ' '}
          </AppText>
        </SheetBody>
      </BottomSheet>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: spacing.xl, gap: spacing.xl, backgroundColor: colors.background },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { letterSpacing: 4 },
  heading: { gap: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  footer: { marginTop: 'auto', gap: spacing.sm, paddingTop: spacing.lg },
  message: { marginTop: -spacing.sm },
});
