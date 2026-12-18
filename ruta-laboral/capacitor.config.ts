import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.vicente.rutalaboral',
  appName: 'Ruta Laboral',
  backgroundColor: '#f5f6f2',
  // API json-server de práctica en la red local. Producción debe usar HTTPS.
  android: { allowMixedContent: true },
  ios: { contentInset: 'automatic', backgroundColor: '#f5f6f2' },
  webDir: 'www',
};

export default config;
