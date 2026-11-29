import { Injectable } from '@angular/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import { BehaviorSubject } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class Device {
  readonly position$ = new BehaviorSubject<Position | null>(null);
  readonly error$ = new BehaviorSubject('');
  watchId?: string;
  tracking = false;
  updates = 0;
  private generation = 0;
  async start(): Promise<void> {
    await this.stop();
    const generation = ++this.generation;
    this.tracking = true;
    this.error$.next('');
    this.updates = 0;
    try {
      const id = await Geolocation.watchPosition(
        {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 10000,
          minimumUpdateInterval: 5000,
        },
        (position, error) => {
          if (generation !== this.generation || !this.tracking) return;
          if (error) {
            this.error$.next(
              'No se pudo obtener la ubicación. Revisa los permisos y activa la ubicación del dispositivo.',
            );
            void this.stop();
          } else if (position) {
            this.updates++;
            this.position$.next(position);
          }
        },
      );
      if (generation !== this.generation || !this.tracking) await Geolocation.clearWatch({ id });
      else this.watchId = id;
    } catch {
      this.tracking = false;
      this.error$.next('No se inició el seguimiento. Autoriza la ubicación y vuelve a intentar.');
    }
  }
  async stop(): Promise<void> {
    ++this.generation;
    this.tracking = false;
    const id = this.watchId;
    this.watchId = undefined;
    if (id) await Geolocation.clearWatch({ id });
  }
}
