import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClipboardList, History, LayoutGrid, UserRound, type LucideIcon } from '@/components/common/icons';
import { useLanguage, useT, type PlainKey } from '@/i18n';
import { colors, fontFamily, radius } from '@/theme/tokens';

const tabs: { name: string; title: PlainKey; icon: LucideIcon }[] = [
  { name: 'tables', title: 'Tables', icon: LayoutGrid },
  { name: 'orders', title: 'Orders', icon: ClipboardList },
  { name: 'history', title: 'History', icon: History },
  { name: 'profile', title: 'Profile', icon: UserRound },
];

export default function TabsLayout() {
  const t = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: [styles.label, { fontFamily: fontFamily[language].semibold }],
        tabBarLabelPosition: 'below-icon',
        tabBarAllowFontScaling: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: [styles.bar, { height: 70 + insets.bottom, paddingBottom: insets.bottom + 6 }],
      }}>
      {tabs.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(title),
            tabBarIcon: ({ focused, color }) => (
              <View style={[styles.indicator, focused && styles.indicatorActive]}>
                <Icon size={22} color={color} strokeWidth={focused ? 2.25 : 1.9} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingTop: 6,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    elevation: 0,
  },
  label: { fontSize: 12, lineHeight: 18, marginTop: 2 },
  indicator: {
    width: 56,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorActive: { backgroundColor: colors.primarySoft },
});
