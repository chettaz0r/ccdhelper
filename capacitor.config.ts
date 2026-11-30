import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ru.ccdplanet.helper',
  appName: 'Помощник CCDPLANET',
  webDir: 'dist',
  android: {
    backgroundColor: '#0e0e0e',
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
