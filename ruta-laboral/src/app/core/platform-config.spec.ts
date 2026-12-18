import { ionicPlatformConfig } from './platform-config';

describe('configuración visual por plataforma', () => {
  it('usa las convenciones de iOS sin ripple', () => {
    expect(ionicPlatformConfig('ios')).toMatchObject({ mode: 'ios', rippleEffect: false });
  });
  it.each(['android', 'web'])('usa Material Design en %s', (platform) => {
    expect(ionicPlatformConfig(platform)).toMatchObject({ mode: 'md', rippleEffect: true });
  });
});
