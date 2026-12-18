import { Capacitor } from '@capacitor/core';

/** Configuración de Ionic compartida por el módulo raíz y las pruebas. */
export function ionicPlatformConfig(platform = Capacitor.getPlatform()) {
  return {
    mode: platform === 'ios' ? ('ios' as const) : ('md' as const),
    animated: true,
    rippleEffect: platform !== 'ios',
  };
}
