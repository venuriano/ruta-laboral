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
  private subscription?: Subscription;
  private visible = false;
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
    this.visible = true;
    this.last = (await this.storage.get(`lastLocation:${this.auth.user}`)) ?? undefined;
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
    this.cdr.markForCheck();
  }
  private showMap(): void {
    if (this.last)
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://maps.google.com/maps?q=${Number(this.last.latitude)},${Number(this.last.longitude)}&z=15&output=embed`,
      );
  }
  ionViewWillLeave(): void {
    this.cleanup();
  }
  ngOnDestroy(): void {
    this.cleanup();
  }
  private cleanup(): void {
    this.visible = false;
    this.subscription?.unsubscribe();
    document.removeEventListener('visibilitychange', this.onVisibility);
    void this.device.stop();
  }
}
