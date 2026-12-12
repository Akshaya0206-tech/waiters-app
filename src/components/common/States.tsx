import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { PrimaryButton, SecondaryButton } from './Button';
import { CircleAlert, type LucideIcon } from './icons';

interface StateAction {
  label: string;
  onPress: () => void;
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: StateAction;
}

export function EmptyState({ icon: Icon, title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Icon size={28} color={colors.primary} strokeWidth={1.75} />
      </View>
      <AppText variant="section" align="center">
        {title}
      </AppText>
      <AppText color="textSecondary" align="center" style={styles.message}>
        {message}
      </AppText>
      {action && <SecondaryButton label={action.label} onPress={action.onPress} size="compact" style={styles.action} />}
    </View>
  );
}

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <View style={[styles.container, styles.fill]} accessibilityLabel={label} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  action: StateAction;
  secondaryAction?: StateAction;
}

export function ErrorState({ title, message, action, secondaryAction }: ErrorStateProps) {
  return (
    <View style={[styles.container, styles.fill]}>
      <View style={[styles.icon, styles.errorIcon]}>
        <CircleAlert size={28} color={colors.error} strokeWidth={1.75} />
      </View>
      <AppText variant="section" align="center">
        {title}
      </AppText>
      <AppText color="textSecondary" align="center" style={styles.message}>
        {message}
      </AppText>
      <PrimaryButton label={action.label} onPress={action.onPress} size="compact" style={styles.action} />
      {secondaryAction && (
        <SecondaryButton
          label={secondaryAction.label}
          onPress={secondaryAction.onPress}
          tone="danger"
          size="compact"
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  container: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.sm },
  icon: {
    width: 64,
    height: 64,
    marginBottom: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  errorIcon: { backgroundColor: colors.errorBackground },
  message: { maxWidth: 320 },
  action: { minWidth: 200, marginTop: spacing.sm },
});
