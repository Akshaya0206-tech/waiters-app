import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useT } from '@/i18n';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { PrimaryButton, SecondaryButton } from './Button';

interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'default',
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const t = useT();
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
      navigationBarTranslucent>
      <View style={styles.center}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel={t('Close dialog')} />
        <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
          <AppText variant="section">{title}</AppText>
          <AppText color="textSecondary">{message}</AppText>
          <View style={styles.actions}>
            <SecondaryButton
              label={cancelLabel ?? t('Go back')}
              onPress={onCancel}
              size="compact"
              style={styles.action}
            />
            <PrimaryButton label={confirmLabel} onPress={onConfirm} tone={tone} size="compact" style={styles.action} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, backgroundColor: colors.scrim },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: spacing.xl,
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  action: { flex: 1 },
});
