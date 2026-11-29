import { Injectable } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
@Injectable({ providedIn: 'root' })
export class UiService {
  constructor(
    private toast: ToastController,
    private alerts: AlertController,
  ) {}
  async message(message: string): Promise<void> {
    const toast = await this.toast.create({ message, duration: 3500, position: 'bottom' });
    await toast.present();
  }
  async confirm(message: string): Promise<boolean> {
    const alert = await this.alerts.create({
      header: 'Confirmar eliminación',
      message,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'confirm' },
      ],
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'confirm';
  }
  async show(header: string, message: string): Promise<void> {
    const alert = await this.alerts.create({ header, message, buttons: ['Aceptar'] });
    await alert.present();
  }
}
