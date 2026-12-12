import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useT } from '@/i18n';
import { spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { ArrowLeft } from './icons';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  /** Focused screens pass a back action. Tab screens leave it out. */
  onBack?: () => void;
  right?: ReactNode;
}

export function AppHeader({ title, subtitle, onBack, right }: AppHeaderProps) {
  const t = useT();
  return (
    <View style={[styles.header, onBack ? styles.focused : styles.tab]}>
      {onBack && <IconButton icon={ArrowLeft} label={t('Go back')} onPress={onBack} active />}
      <View style={styles.text}>
        <AppText
          variant={onBack ? 'section' : 'screenTitle'}
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={onBack ? 1 : 2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  focused: { paddingHorizontal: spacing.xs, paddingVertical: spacing.xs, minHeight: 60, gap: spacing.xs },
  tab: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  text: { flex: 1, gap: 2 },
});
