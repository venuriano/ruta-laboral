import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { NavController } from '@ionic/angular/lazy';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-register',
  templateUrl: 'register.page.html',
  standalone: false,
})
export class RegisterPage {
  user = '';
  pin = '';
  confirm = '';
  busy = false;
  error = '';
  constructor(
    private auth: AuthService,
    private nav: NavController,
  ) {}
  async submit(): Promise<void> {
    if (this.pin !== this.confirm) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      await this.auth.login(this.user, this.pin, true);
      await this.nav.navigateRoot('/home', { state: { user: this.user }, replaceUrl: true });
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo crear la cuenta.';
    } finally {
      this.busy = false;
    }
  }
}
