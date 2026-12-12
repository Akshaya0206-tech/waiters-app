import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/tokens';
import { getInitials } from '@/utils/text';
import { AppText } from './AppText';

interface AvatarProps {
  name: string;
  size?: number;
  selected?: boolean;
}

export function Avatar({ name, size = 44, selected = true }: AvatarProps) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        selected ? styles.selected : styles.idle,
      ]}>
      <AppText
        variant={size > 50 ? 'section' : 'label'}
        weight="bold"
        color={selected ? 'textOnPrimary' : 'primary'}
        maxFontSizeMultiplier={1}>
        {getInitials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.primary },
  idle: { backgroundColor: colors.primarySoft },
});
