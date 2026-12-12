import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, sizes, spacing } from '@/theme/tokens';
import type { Language } from '@/types';
import { haptics } from '@/utils/haptics';
import { AppText } from './AppText';

interface SegmentedControlProps<Id extends string> {
  /** `language` is for options written in a language other than the app's. */
  options: { id: Id; label: string; language?: Language }[];
  value: Id;
  onChange: (id: Id) => void;
}

export function SegmentedControl<Id extends string>({ options, value, onChange }: SegmentedControlProps<Id>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            onPress={() => {
              haptics.select();
              onChange(option.id);
            }}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            style={[styles.segment, selected && styles.selected]}>
            <AppText
              variant="label"
              language={option.language}
              color={selected ? 'textOnPrimary' : 'textSecondary'}
              numberOfLines={1}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  segment: {
    flex: 1,
    minHeight: sizes.touch - 6,
    paddingHorizontal: spacing.xs,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primary },
});
