import { ChangeDetectionStrategy } from '@angular/core';
import { Component, Input } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { UiService } from '../core/ui.service';
import { NavController } from '@ionic/angular/lazy';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-header',
  standalone: false,
  template: ` <ion-header class="ion-no-border"
    ><ion-toolbar class="brand-toolbar"
      ><div class="app-bar">
        <a routerLink="/home" class="brand" aria-label="Ruta Laboral, ir al inicio"
          ><span class="brand-icon">↗</span
          ><span
            >ruta<span class="brand-light">laboral</span><small>TU PRÓXIMO PASO</small></span
          ></a
        >
        <nav aria-label="Navegación principal">
          <a routerLink="/home" routerLinkActive="selected">Mi perfil</a
          ><a routerLink="/opportunities" routerLinkActive="selected">Oportunidades</a
          ><a routerLink="/posts" routerLinkActive="selected">Comunidad</a
          ><a routerLink="/map" routerLinkActive="selected">Mi ubicación</a
          ><a routerLink="/settings" routerLinkActive="selected">Ajustes</a>
        </nav>
        <ion-button
          class="logout"
          fill="clear"
          size="small"
          (click)="logout()"
          aria-label="Cerrar sesión"
          >Salir ↗</ion-button
        >
      </div>
      <div class="mobile-title">{{ title }}</div></ion-toolbar
    ></ion-header
  >`,
})
export class HeaderComponent {
  @Input() title = '';
  constructor(
    private auth: AuthService,
    private nav: NavController,
    private ui: UiService,
  ) {}
  async logout(): Promise<void> {
    try {
      await this.auth.logout();
      await this.nav.navigateRoot('/login', { replaceUrl: true });
    } catch {
      await this.ui.message('No se pudo cerrar la sesión. Vuelve a intentar.');
    }
  }
}
