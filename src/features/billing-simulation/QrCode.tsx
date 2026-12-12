import createQrCode from 'qrcode-generator';
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

/** Blank modules around the code that scanners need to find it. */
const QUIET_ZONE = 4;

/** Draws a QR code on the device, without a network request. */
export function QrCode({ value, size, label }: { value: string; size: number; label: string }) {
  const { path, extent } = useMemo(() => {
    const code = createQrCode(0, 'M');
    code.addData(value);
    code.make();
    const count = code.getModuleCount();
    let d = '';
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (code.isDark(row, col)) d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
      }
    }
    return { path: d, extent: count + QUIET_ZONE * 2 };
  }, [value]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: size, height: size, backgroundColor: colors.surface }}>
      <Svg width={size} height={size} viewBox={`0 0 ${extent} ${extent}`}>
        <Path d={path} fill={colors.text} />
      </Svg>
    </View>
  );
}
