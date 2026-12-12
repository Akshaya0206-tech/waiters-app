import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 40;

/** Emerald disc that settles in while the check mark draws itself. */
export function SuccessAnimation({ size = 88 }: { size?: number }) {
  const disc = useSharedValue(0);
  const check = useSharedValue(0);

  useEffect(() => {
    disc.set(withTiming(1, { duration: 260, easing: Easing.out(Easing.back(1.6)) }));
    check.set(withDelay(160, withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) })));
  }, [check, disc]);

  const discStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, disc.get()),
    transform: [{ scale: 0.6 + disc.get() * 0.4 }],
  }));
  const checkProps = useAnimatedProps(() => ({ strokeDashoffset: CHECK_LENGTH * (1 - check.get()) }));

  return (
    <Animated.View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }, discStyle]}
      aria-hidden>
      <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 32 32" fill="none">
        <AnimatedPath
          d="M6 17 L13 24 L27 9"
          stroke={colors.textOnPrimary}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={CHECK_LENGTH}
          animatedProps={checkProps}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.success },
});
