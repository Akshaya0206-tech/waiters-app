import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { colors, fontFamily, LARGE_TEXT_SCALE, MAX_SYSTEM_FONT_SCALE, radius, sizes, spacing } from '@/theme/tokens';
import { Search, X } from './icons';

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
}

export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  const largeText = usePreferencesStore((state) => state.largeText);
  return (
    <View style={styles.container}>
      <Search size={20} color={colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        selectTextOnFocus
        maxFontSizeMultiplier={MAX_SYSTEM_FONT_SCALE}
        style={[styles.input, { fontSize: 15 * (largeText ? LARGE_TEXT_SCALE : 1) }]}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={styles.clear}>
          <X size={18} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.touch,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    paddingLeft: spacing.sm,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: fontFamily.medium,
    // @ts-expect-error Web-only: the container already shows focus.
    outlineStyle: 'none',
  },
  clear: { width: sizes.touch, height: sizes.touch, alignItems: 'center', justifyContent: 'center' },
});
