import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { App } from '@capacitor/app';
import { AuthService } from './core/auth.service';
import { DBTask } from './core/dbtask.service';
import { Device } from './core/device';
import { UiService } from './core/ui.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(auth: AuthService, db: DBTask, device: Device, ui: UiService) {
    void App.addListener('appStateChange', (state) => {
      if (!state.isActive) void device.stop();
    });
    // Android puede destruir el proceso mientras la actividad externa de cámara está abierta.
    void App.addListener('appRestoredResult', async (result) => {
      if (result.pluginId !== 'Camera' || !result.success || !result.data?.dataUrl) return;
      try {
        await auth.restore();
        if (!auth.user) return;
        const profile = (await db.profile(auth.user)) ?? {
          firstName: '',
          lastName: '',
          education: '',
          birthDate: '',
        };
        await db.saveProfile(auth.user, { ...profile, photo: result.data.dataUrl });
        await ui.message('Se recuperó la foto tomada antes de reiniciar la aplicación.');
      } catch {
        await ui.message('No se pudo recuperar la foto. Puedes tomarla nuevamente.');
      }
    });
  }
}
