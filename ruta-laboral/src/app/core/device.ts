import { Injectable, NgZone } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { BehaviorSubject } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class Device {
  readonly position$ = new BehaviorSubject<Position | null>(null);
  readonly error$ = new BehaviorSubject('');
  watchId?: string;
  tracking = false;
  locating = false;
  updates = 0;
  private generation = 0;
  constructor(private zone: NgZone) {}
  async start(): Promise<void> {
    await this.stop();
    const generation = ++this.generation;
    this.tracking = true;
    this.locating = true;
    this.error$.next('');
    this.updates = 0;
    try {
      if (Capacitor.isNativePlatform()) {
        let permission = await Geolocation.checkPermissions();
        if (generation !== this.generation) return;
        if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') {
          permission = await Geolocation.requestPermissions({ permissions: ['location'] });
        }
        if (generation !== this.generation) return;
        if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') {
          throw new Error('Permiso de ubicación denegado');
        }
      }
      const first = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });
      if (generation !== this.generation || !this.tracking) return;
      this.publish(first);
      const id = await Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
          minimumUpdateInterval: 5000,
        },
        (position, error) => {
          if (generation !== this.generation || !this.tracking) return;
          if (error) {
            this.zone.run(() =>
              this.error$.next(
                'Se interrumpió la ubicación. Revisa los permisos y la ubicación del dispositivo.',
              ),
            );
            void this.stop();
          } else if (position) {
            this.publish(position);
          }
        },
      );
      if (generation !== this.generation || !this.tracking) await Geolocation.clearWatch({ id });
      else this.watchId = id;
    } catch {
      if (generation !== this.generation) return;
      this.zone.run(() => {
        this.tracking = false;
        this.locating = false;
        this.error$.next(
          'No se obtuvo una posición nueva. Revisa el permiso y activa la ubicación del dispositivo.',
        );
      });
    }
  }
  private publish(position: Position): void {
    this.zone.run(() => {
      this.locating = false;
      this.updates++;
      this.position$.next(position);
    });
  }
  async stop(): Promise<void> {
    ++this.generation;
    this.tracking = false;
    this.locating = false;
    const id = this.watchId;
    this.watchId = undefined;
    if (id) {
      try {
        await Geolocation.clearWatch({ id });
      } catch {
        this.zone.run(() =>
          this.error$.next('No se pudo liberar la ubicación. Vuelve a abrir la aplicación.'),
        );
      }
    }
  }
}
