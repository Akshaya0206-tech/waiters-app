import type { ExpoConfig } from 'expo/config';

const NAVY = '#16324F';
const IVORY = '#F8F7F4';

const config: ExpoConfig = {
  name: 'Mani’s – Staff Workspace',
  slug: 'qazeen-waiter',
  version: '1.0.0',
  scheme: 'qazeen',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  icon: './assets/images/icon.png',
  backgroundColor: IVORY,
  android: {
    package: 'com.qazeen.staffworkspace',
    adaptiveIcon: {
      backgroundColor: NAVY,
      foregroundImage: './assets/images/adaptive-icon.png',
    },
  },
  ios: {
    bundleIdentifier: 'com.qazeen.staffworkspace',
    supportsTablet: true,
  },
  web: {
    // Web output is only a convenience for previewing the UI during development.
    bundler: 'metro',
    output: 'single',
    favicon: './assets/images/icon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: NAVY,
        image: './assets/images/splash-icon.png',
        imageWidth: 96,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
};

export default config;
