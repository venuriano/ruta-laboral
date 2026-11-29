import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cl.vicente.rutalaboral',
  appName: 'Ruta Laboral',
  // API json-server de práctica en la red local. Producción debe usar HTTPS.
  android: { allowMixedContent: true },
  webDir: 'www',
};

export default config;
