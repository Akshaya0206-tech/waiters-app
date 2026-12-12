import { StyleSheet, TextInput } from 'react-native';
import { useLanguage } from '@/i18n';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { colors, fontFamily, LARGE_TEXT_SCALE, MAX_SYSTEM_FONT_SCALE, radius, spacing } from '@/theme/tokens';

interface NoteInputProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  label: string;
}

export function NoteInput({ value, onChangeText, placeholder, label }: NoteInputProps) {
  const language = useLanguage();
  const largeText = usePreferencesStore((state) => state.largeText);
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      accessibilityLabel={label}
      multiline
      maxLength={140}
      maxFontSizeMultiplier={MAX_SYSTEM_FONT_SCALE}
      style={[
        styles.input,
        { fontFamily: fontFamily[language].medium, fontSize: 15 * (largeText ? LARGE_TEXT_SCALE : 1) },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 72,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.text,
    textAlignVertical: 'top',
  },
});
