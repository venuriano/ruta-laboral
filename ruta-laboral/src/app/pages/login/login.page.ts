import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { NavController } from '@ionic/angular/lazy';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-login',
  templateUrl: 'login.page.html',
  standalone: false,
})
export class LoginPage {
  user = '';
  pin = '';
  error = '';
  busy = false;
  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private nav: NavController,
  ) {}
  async ionViewWillEnter(): Promise<void> {
    this.pin = '';
    this.error = '';
    try {
      await this.auth.restore();
      if (this.auth.user) await this.router.navigateByUrl('/home', { replaceUrl: true });
    } catch {
      this.error =
        'No se pudo abrir SQLite. Comprueba que el navegador permita guardar datos y recarga.';
    }
    if (this.route.snapshot.queryParamMap.has('storageError'))
      this.error = 'No se pudo recuperar la sesión guardada. Recarga e intenta nuevamente.';
  }
  async submit(): Promise<void> {
    this.busy = true;
    this.error = '';
    try {
      await this.auth.login(this.user, this.pin);
      await this.nav.navigateRoot('/home', { state: { user: this.user }, replaceUrl: true });
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo iniciar sesión.';
    } finally {
      this.busy = false;
    }
  }
}
