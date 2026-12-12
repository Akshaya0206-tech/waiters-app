import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, motion, radius, type ColorName } from '@/theme/tokens';

interface ProgressBarProps {
  /** 0 to 1. */
  progress: number;
  color?: ColorName;
  track?: ColorName;
  height?: number;
}

export function ProgressBar({ progress, color = 'success', track = 'border', height = 6 }: ProgressBarProps) {
  const value = useSharedValue(progress);
  useEffect(() => {
    value.set(withTiming(progress, { duration: motion.slow }));
  }, [progress, value]);
  const fill = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));

  return (
    <View
      style={[styles.track, { height, backgroundColor: colors[track] }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <Animated.View style={[styles.fill, { backgroundColor: colors[color] }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
