import { ChangeDetectionStrategy } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Component, OnDestroy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { Device } from '../../core/device';
import { StorageService } from '../../core/storage.service';
import { AuthService } from '../../core/auth.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-map',
  templateUrl: 'map.page.html',
  standalone: false,
})
export class MapPage implements OnDestroy {
  mapUrl?: SafeResourceUrl;
  last?: { latitude: number; longitude: number; accuracy: number; timestamp: number };
  stale = false;
  online = navigator.onLine;
  externalMapUrl = '';
  private mapCenter = '';
  private onNetwork = (): void => {
    this.online = navigator.onLine;
    this.cdr.markForCheck();
  };
  private subscription?: Subscription;
  private visible = false;
  private viewGeneration = 0;
  private onVisibility = (): void => {
    if (document.hidden) void this.device.stop();
  };
  constructor(
    public device: Device,
    private sanitizer: DomSanitizer,
    private storage: StorageService,
    private cdr: ChangeDetectorRef,
    private auth: AuthService,
  ) {}
  async ionViewWillEnter(): Promise<void> {
    const generation = ++this.viewGeneration;
    this.visible = true;
    this.online = navigator.onLine;
    this.last = undefined;
    this.mapUrl = undefined;
    this.mapCenter = '';
    this.stale = false;
    this.last = (await this.storage.get(`lastLocation:${this.auth.user}`)) ?? undefined;
    if (!this.visible || generation !== this.viewGeneration) return;
    if (this.last) {
      this.stale = true;
      this.showMap();
    }
    this.subscription = this.device.position$.subscribe((position) => {
      if (!position || !this.visible || !this.device.tracking) return;
      this.last = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      };
      this.stale = false;
      this.showMap();
      this.cdr.markForCheck();
      void this.storage.set(`lastLocation:${this.auth.user}`, this.last);
    });
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('online', this.onNetwork);
    window.addEventListener('offline', this.onNetwork);
    this.cdr.markForCheck();
  }
  private showMap(): void {
    if (!this.last) return;
    const { latitude: lat, longitude: lon } = this.last;
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
      return;
    this.externalMapUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
    // Evita recargar el mapa por cada pequeña variación del GPS.
    const center = `${lat.toFixed(4)},${lon.toFixed(4)}`;
    if (center === this.mapCenter) return;
    this.mapCenter = center;
    const box = [
      Math.max(-180, lon - 0.01),
      Math.max(-85, lat - 0.01),
      Math.min(180, lon + 0.01),
      Math.min(85, lat + 0.01),
    ].join(',');
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik&marker=${lat},${lon}`,
    );
  }
  ionViewWillLeave(): void {
    this.cleanup();
  }
  ngOnDestroy(): void {
    this.cleanup();
  }
  private cleanup(): void {
    ++this.viewGeneration;
    this.visible = false;
    this.subscription?.unsubscribe();
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('online', this.onNetwork);
    window.removeEventListener('offline', this.onNetwork);
    void this.device.stop();
  }
}
