import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useLanguage, useT } from '@/i18n';
import { colors } from '@/theme/tokens';
import { AppText } from './AppText';

interface BrandMarkProps {
  size?: number;
  color?: string;
}

/**
 * Temporary logo: an "M" on a dinner plate.
 * Replace this component when the official Mani’s logo is available.
 */
export function BrandMark({ size = 32, color = colors.primary }: BrandMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Circle cx={32} cy={32} r={27} stroke={color} strokeWidth={4} />
      <Path
        d="M21 43 V22 L32 36 L43 22 V43"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Wordmark set in tracked capitals. */
export function BrandLockup({ inverted = false }: { inverted?: boolean }) {
  const t = useT();
  const language = useLanguage();
  return (
    <View style={styles.lockup}>
      <BrandMark size={72} color={inverted ? colors.textOnPrimary : colors.primary} />
      <View style={styles.words}>
        <AppText
          variant="amount"
          language="en"
          color={inverted ? 'textOnPrimary' : 'primary'}
          style={styles.name}
          accessibilityLabel="Mani’s">
          MANI’S
        </AppText>
        <AppText variant="micro" color={inverted ? 'textOnPrimaryMuted' : 'textSecondary'} style={language === 'en' && styles.descriptor}>
          {t('RESTAURANT')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: { alignItems: 'center', gap: 20 },
  words: { alignItems: 'center', gap: 4 },
  // Trailing letter spacing is balanced so the words stay optically centred.
  name: { fontSize: 32, lineHeight: 40, letterSpacing: 8, marginRight: -8 },
  descriptor: { letterSpacing: 5, marginRight: -5 },
});
