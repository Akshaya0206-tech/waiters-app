import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '@/i18n';
import { colors, motion, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { BrandLockup } from './BrandMark';

const MIN_VISIBLE_MS = 900;

interface BrandSplashProps {
  ready: boolean;
  onFinished: () => void;
}

/** Covers the app while saved state loads, then fades to the first screen. */
export function BrandSplash({ ready, onFinished }: BrandSplashProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const opacity = useSharedValue(1);
  const [minimumShown, setMinimumShown] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumShown(true), MIN_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || !minimumShown) return;
    opacity.set(withTiming(0, { duration: motion.base }));
    const timer = setTimeout(onFinished, motion.base);
    return () => clearTimeout(timer);
  }, [minimumShown, onFinished, opacity, ready]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.splash, animatedStyle]}>
      <Animated.View entering={FadeIn.duration(450)} style={styles.brand}>
        <BrandLockup inverted />
        <View style={styles.rule} />
        <View style={styles.titles}>
          <AppText variant="section" color="textOnPrimary" weight="semibold">
            {t('Staff Workspace')}
          </AppText>
          <AppText color="textOnPrimaryMuted" align="center">
            {t('Seamless service. Every table.')}
          </AppText>
        </View>
      </Animated.View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.xl }]}>
        <ActivityIndicator color={colors.textOnPrimaryMuted} />
        <AppText variant="micro" color="textOnPrimaryMuted">
          {t('Version {version}', { version: Constants.expoConfig?.version ?? '1.0.0' })}
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  splash: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  brand: { alignItems: 'center', gap: spacing.xl },
  rule: { width: 32, height: 1, backgroundColor: colors.textOnPrimaryMuted, opacity: 0.5 },
  titles: { alignItems: 'center', gap: spacing.xs },
  footer: { position: 'absolute', bottom: 0, alignItems: 'center', gap: spacing.lg },
});
