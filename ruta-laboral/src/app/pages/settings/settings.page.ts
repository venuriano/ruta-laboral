import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { DBTask } from '../../core/dbtask.service';
import { AuthService } from '../../core/auth.service';
import { Device } from '../../core/device';
import { UiService } from '../../core/ui.service';
import { APP_INFO } from '../../core/app-info';
import { Capacitor } from '@capacitor/core';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  standalone: false,
})
export class SettingsPage {
  readonly app = APP_INFO;
  readonly platform = Capacitor.getPlatform();
  url = '';
  error = '';
  busy = false;
  constructor(
    private api: ApiService,
    public db: DBTask,
    public auth: AuthService,
    public device: Device,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  async ionViewWillEnter(): Promise<void> {
    this.url = await this.api.base();
    this.cdr.markForCheck();
  }
  async save(): Promise<void> {
    this.error = '';
    try {
      await this.api.configure(this.url.trim());
      await this.ui.message('Dirección del servidor guardada.');
    } catch {
      this.error = 'Ingresa una dirección HTTP o HTTPS válida, sin credenciales ni parámetros.';
    }
  }
  async test(): Promise<void> {
    this.busy = true;
    this.error = '';
    try {
      const result = await this.api.opportunities();
      await this.ui.message(
        result.cached
          ? 'El servidor no responde. Se recuperó la copia local.'
          : `Conexión correcta: ${result.data.length} oportunidades.`,
      );
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Falló la conexión.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
