import { TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { Device } from './device';

vi.mock('@capacitor/geolocation', () => ({
  Geolocation: {
    getCurrentPosition: vi.fn(),
    watchPosition: vi.fn(),
    clearWatch: vi.fn(),
    checkPermissions: vi.fn(),
    requestPermissions: vi.fn(),
  },
}));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: vi.fn() } }));

describe('Device: ubicación actual, permisos y liberación del seguimiento', () => {
  let device: Device;
  const first = {
    timestamp: 1000,
    coords: { latitude: -33.4489, longitude: -70.6693, accuracy: 10 },
  } as Position;
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
    vi.mocked(Geolocation.getCurrentPosition).mockResolvedValue(first);
    vi.mocked(Geolocation.watchPosition).mockResolvedValue('watch-1');
    vi.mocked(Geolocation.clearWatch).mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [Device, { provide: NgZone, useValue: { run: (fn: () => unknown) => fn() } }],
    });
    device = TestBed.inject(Device);
  });
  it('pide una posición nueva antes del seguimiento y la publica en Angular', async () => {
    await device.start();
    expect(Geolocation.getCurrentPosition).toHaveBeenCalledWith(
      expect.objectContaining({ maximumAge: 0 }),
    );
    expect(device.position$.value).toEqual(first);
    expect(device.locating).toBe(false);
    expect(device.tracking).toBe(true);
    expect(device.watchId).toBe('watch-1');
  });
  it('descarta una posición pendiente si el usuario sale antes de recibirla', async () => {
    let resolve!: (position: Position) => void;
    vi.mocked(Geolocation.getCurrentPosition).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const pending = device.start();
    await vi.waitFor(() => expect(Geolocation.getCurrentPosition).toHaveBeenCalled());
    await device.stop();
    resolve(first);
    await pending;
    expect(device.position$.value).toBeNull();
    expect(Geolocation.watchPosition).not.toHaveBeenCalled();
    expect(device.tracking).toBe(false);
  });
  it('libera un identificador de seguimiento que llega después de salir', async () => {
    let resolve!: (id: string) => void;
    vi.mocked(Geolocation.watchPosition).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const pending = device.start();
    await vi.waitFor(() => expect(Geolocation.watchPosition).toHaveBeenCalled());
    await device.stop();
    resolve('late-watch');
    await pending;
    expect(Geolocation.clearWatch).toHaveBeenCalledWith({ id: 'late-watch' });
    expect(device.watchId).toBeUndefined();
  });
  it('no consulta GPS nativo si el permiso sigue denegado', async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue({
      location: 'denied',
      coarseLocation: 'denied',
    });
    vi.mocked(Geolocation.requestPermissions).mockResolvedValue({
      location: 'denied',
      coarseLocation: 'denied',
    });
    await device.start();
    expect(Geolocation.getCurrentPosition).not.toHaveBeenCalled();
    expect(device.tracking).toBe(false);
    expect(device.error$.value).toContain('permiso');
  });
  it('acepta el permiso de ubicación aproximada disponible en Android', async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    vi.mocked(Geolocation.checkPermissions).mockResolvedValue({
      location: 'denied',
      coarseLocation: 'granted',
    });
    await device.start();
    expect(Geolocation.requestPermissions).not.toHaveBeenCalled();
    expect(device.position$.value).toEqual(first);
  });
  it('ignora callbacks de un seguimiento ya detenido', async () => {
    await device.start();
    const callback = vi.mocked(Geolocation.watchPosition).mock.calls[0][1];
    await device.stop();
    callback({ ...first, timestamp: 2000 }, undefined);
    expect(device.position$.value?.timestamp).toBe(1000);
    expect(device.updates).toBe(1);
    expect(Geolocation.clearWatch).toHaveBeenCalledWith({ id: 'watch-1' });
  });
  it('informa un fallo inicial sin confundir la posición anterior con una nueva', async () => {
    vi.mocked(Geolocation.getCurrentPosition).mockRejectedValue(new Error('Timeout'));
    await device.start();
    expect(device.locating).toBe(false);
    expect(device.tracking).toBe(false);
    expect(device.position$.value).toBeNull();
    expect(device.error$.value).toContain('posición nueva');
  });
  it('maneja un fallo al liberar el plugin sin una promesa rechazada sin atender', async () => {
    await device.start();
    vi.mocked(Geolocation.clearWatch).mockRejectedValue(new Error('Plugin no disponible'));
    await expect(device.stop()).resolves.toBeUndefined();
    expect(device.watchId).toBeUndefined();
    expect(device.error$.value).toContain('liberar');
  });
});
