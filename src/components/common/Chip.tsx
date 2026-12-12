import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';
import { AppText } from './AppText';
import { Check } from './icons';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Shows a check mark, for chips that can be combined. */
  multiple?: boolean;
}

/** A 48 dp touch target around a 38 dp pill. */
export function Chip({ label, selected, onPress, multiple = false }: ChipProps) {
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole={multiple ? 'checkbox' : 'button'}
      accessibilityLabel={label}
      accessibilityState={multiple ? { checked: selected } : { selected }}
      style={styles.touch}>
      <View style={[styles.pill, selected && styles.selected]}>
        {multiple && selected && <Check size={15} color={colors.textOnPrimary} strokeWidth={3} />}
        <AppText variant="label" color={selected ? 'textOnPrimary' : 'text'}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

interface ChipRowProps<Id extends string> {
  options: { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
}

/** Horizontally scrolling single-choice filter. */
export function ChipRow<Id extends string>({ options, value, onChange }: ChipRowProps<Id>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.row}
      contentContainerStyle={styles.rowContent}>
      {options.map((option) => (
        <Chip
          key={option.id}
          label={option.label}
          selected={option.id === value}
          onPress={() => onChange(option.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  touch: { minHeight: sizes.touch, justifyContent: 'center' },
  pill: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  row: { flexGrow: 0, flexShrink: 0 },
  rowContent: { paddingHorizontal: spacing.lg, gap: spacing.sm },
});
