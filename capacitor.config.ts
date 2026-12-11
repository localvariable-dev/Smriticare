import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.smriticare.app',
  appName: 'Smriti-Care',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
