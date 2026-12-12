import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { AppHeader } from '@/components/common/AppHeader';
import { AppText } from '@/components/common/AppText';
import { Avatar } from '@/components/common/Avatar';
import { BottomSheet, SheetBody } from '@/components/common/BottomSheet';
import { BrandMark } from '@/components/common/BrandMark';
import { Card } from '@/components/common/Card';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { DemoPill } from '@/components/common/DemoPill';
import {
  ChevronRight,
  Info,
  LogOut,
  RotateCcw,
  Type,
  Vibrate,
  type LucideIcon,
} from '@/components/common/icons';
import { LanguageSwitch } from '@/components/common/LanguageSwitch';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { resetDemoData } from '@/features/app/appData';
import { logout } from '@/features/auth/authActions';
import { cartQuantity } from '@/features/cart/cartLogic';
import { selectWaiterStats } from '@/features/orders/orderSelectors';
import { useNow } from '@/hooks/useNow';
import { localName, plural, useT } from '@/i18n';
import { useAuthStore, useCurrentWaiter } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useOrderStore } from '@/stores/orderStore';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { showToast } from '@/stores/toastStore';
import { colors, sizes, spacing } from '@/theme/tokens';
import { formatTime } from '@/utils/time';

const version = Constants.expoConfig?.version ?? '1.0.0';

export default function ProfileScreen() {
  const t = useT();
  const now = useNow(60_000);
  const waiter = useCurrentWaiter();
  const session = useAuthStore((state) => state.session);
  const orders = useOrderStore((state) => state.orders);
  const drafts = useCartStore((state) => state.drafts);
  const { haptics: hapticsOn, largeText, setPreference } = usePreferencesStore();
  const [dialog, setDialog] = useState<'reset' | 'logout' | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);

  if (!waiter) return null;
  const { handledToday, completedToday } = selectWaiterStats(orders, waiter.id, now);
  const draftTables = Object.values(drafts)
    .filter((draft) => cartQuantity(draft) > 0)
    .map((draft) => draft.tableId)
    .sort();

  const reset = async () => {
    setDialog(null);
    const result = await resetDemoData();
    showToast(result.ok ? t('Demo data restored.') : result.error, result.ok ? 'success' : 'error');
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppHeader title={t('Profile')} right={<DemoPill />} />
        <View style={styles.content}>
          <Card style={styles.identity}>
            <Avatar name={localName(waiter)} size={64} />
            <View style={styles.fill}>
              <AppText variant="section">{localName(waiter)}</AppText>
              <AppText color="textSecondary">
                {t(waiter.role)} · {waiter.staffId}
              </AppText>
              {session && (
                <AppText variant="caption" color="textSecondary">
                  {t('Demo session since {time}', { time: formatTime(session.startedAt) })}
                </AppText>
              )}
            </View>
          </Card>

          <View style={styles.stats}>
            <Stat value={handledToday} label={t('Orders handled today')} />
            <Stat value={completedToday} label={t('Completed today')} />
          </View>

          <View style={styles.section}>
            <AppText variant="label" color="textSecondary" accessibilityRole="header">
              {t('Language')}
            </AppText>
            <LanguageSwitch />
          </View>

          <Section title={t('Preferences')}>
            <ToggleRow
              icon={Vibrate}
              label={t('Haptic feedback')}
              value={hapticsOn}
              onChange={(value) => setPreference('haptics', value)}
            />
            <ToggleRow
              icon={Type}
              label={t('Large text')}
              value={largeText}
              onChange={(value) => setPreference('largeText', value)}
              last
            />
          </Section>

          <Section title={t('Application')}>
            <ActionRow
              icon={Info}
              label={t('About application')}
              detail={`v${version}`}
              onPress={() => setAboutOpen(true)}
            />
            <ActionRow icon={RotateCcw} label={t('Reset Demo Data')} onPress={() => setDialog('reset')} />
            <ActionRow icon={LogOut} label={t('Logout')} danger last onPress={() => setDialog('logout')} />
          </Section>
        </View>
      </ScrollView>

      <ConfirmationDialog
        visible={dialog === 'reset'}
        title={t('Reset demo data?')}
        message={t(
          'Every order, draft and history entry on this device is replaced with the original demo data. This cannot be undone.',
        )}
        confirmLabel={t('Reset Data')}
        tone="danger"
        onCancel={() => setDialog(null)}
        onConfirm={() => void reset()}
      />
      <ConfirmationDialog
        visible={dialog === 'logout'}
        title={t('Log out?')}
        message={
          draftTables.length > 0
            ? t('You have {drafts} ({tables}). Drafts and orders stay on this device.', {
                drafts: plural(draftTables.length, 'unfinished draft'),
                tables: draftTables.join(', '),
              })
            : t('Active orders stay on this device.')
        }
        confirmLabel={t('Log Out')}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          logout();
        }}
      />
      <BottomSheet
        visible={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title={t('About')}
        subtitle={t('Version {version}', { version })}>
        <SheetBody>
          <View style={styles.about}>
            <BrandMark size={48} />
            <View style={styles.fill}>
              <AppText variant="cardTitle">{t('Mani’s – Staff Workspace')}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('Seamless service. Every table.')}
              </AppText>
            </View>
          </View>
          <AppText color="textSecondary">
            {t(
              'This is a functional prototype. Orders, menu and billing are simulated and stored only on this device. Dishes and prices are sample values.',
            )}
          </AppText>
        </SheetBody>
      </BottomSheet>
    </ScreenContainer>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <Card style={styles.fill} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="amount" color="primary">
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary" accessibilityRole="header">
        {title}
      </AppText>
      <Card style={styles.rows}>{children}</Card>
    </View>
  );
}

interface ToggleRowProps {
  icon: LucideIcon;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  last?: boolean;
}

function ToggleRow({ icon: Icon, label, value, onChange, last = false }: ToggleRowProps) {
  return (
    <View style={[styles.row, !last && styles.divided]}>
      <Icon size={20} color={colors.textSecondary} />
      <AppText weight="medium" style={styles.fill}>
        {label}
      </AppText>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

interface ActionRowProps {
  icon: LucideIcon;
  label: string;
  detail?: string;
  danger?: boolean;
  last?: boolean;
  onPress: () => void;
}

function ActionRow({ icon: Icon, label, detail, danger = false, last = false, onPress }: ActionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, !last && styles.divided, pressed && styles.pressed]}>
      <Icon size={20} color={danger ? colors.error : colors.textSecondary} />
      <AppText weight="medium" color={danger ? 'error' : 'text'} style={styles.fill}>
        {label}
      </AppText>
      {detail ? (
        <AppText variant="caption" color="textSecondary">
          {detail}
        </AppText>
      ) : null}
      {!danger && <ChevronRight size={18} color={colors.textSecondary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: { paddingBottom: spacing.xl },
  content: { paddingHorizontal: spacing.lg, gap: spacing.lg },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  stats: { flexDirection: 'row', gap: spacing.md },
  section: { gap: spacing.sm },
  rows: { paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: sizes.touch + 8 },
  divided: { borderBottomWidth: 1, borderBottomColor: colors.border },
  pressed: { opacity: 0.6 },
  about: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});
