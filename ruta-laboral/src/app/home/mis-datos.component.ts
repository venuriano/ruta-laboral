import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AnimationController } from '@ionic/angular/lazy';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AuthService } from '../core/auth.service';
import { DBTask } from '../core/dbtask.service';
import { Profile } from '../core/models';
import { UiService } from '../core/ui.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-mis-datos',
  standalone: false,
  template: ` <div class="section-heading">
      <div>
        <span class="eyebrow">01 / MI IDENTIDAD</span>
        <h2>Los detalles que te definen.</h2>
        <p>Construye tu perfil, un paso a la vez.</p>
      </div>
      <span class="pill">Guardado en este dispositivo</span>
    </div>
    <form #form="ngForm" (ngSubmit)="save()" class="profile-layout">
      <div class="photo-card">
        <div class="avatar">
          <img
            *ngIf="profile.photo; else initials"
            [src]="profile.photo"
            alt="Tu foto de perfil"
          /><ng-template #initials>{{
            (profile.firstName || auth.user).slice(0, 1) | uppercase
          }}</ng-template>
        </div>
        <h3>Tu mejor versión</h3>
        <p>Agrega una foto a tu perfil.</p>
        <ion-button fill="outline" size="small" type="button" (click)="photo()" [disabled]="busy"
          >Tomar o elegir foto</ion-button
        ><button
          *ngIf="profile.photo"
          type="button"
          class="text-button"
          (click)="profile.photo = undefined"
        >
          Quitar foto</button
        ><small>La imagen se conserva al guardar.</small>
      </div>
      <div class="form-fields">
        <div #names class="two-col">
          <label
            >Nombre<ion-input
              name="firstName"
              [(ngModel)]="profile.firstName"
              required
              minlength="2"
              maxlength="60"
              placeholder="Tu nombre"
              fill="outline"
            ></ion-input></label
          ><label
            >Apellido<ion-input
              name="lastName"
              [(ngModel)]="profile.lastName"
              required
              minlength="2"
              maxlength="60"
              placeholder="Tu apellido"
              fill="outline"
            ></ion-input
          ></label>
        </div>
        <label
          >Nivel de educación<ion-select
            name="education"
            [(ngModel)]="profile.education"
            required
            placeholder="Selecciona tu nivel"
            fill="outline"
            interface="popover"
            ><ion-select-option *ngFor="let level of levels" [value]="level">{{
              level
            }}</ion-select-option></ion-select
          ></label
        >
        <mat-form-field appearance="outline"
          ><mat-label>Fecha de nacimiento</mat-label
          ><input
            matInput
            name="birthDate"
            [(ngModel)]="birthDate"
            [matDatepicker]="picker"
            [max]="today"
            required
            readonly /><mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle
          ><mat-datepicker #picker></mat-datepicker
        ></mat-form-field>
        <p *ngIf="error" class="error" role="alert">{{ error }}</p>
        <div class="actions">
          <ion-button type="submit" [disabled]="form.invalid || busy">Guardar perfil ↗</ion-button
          ><ion-button fill="outline" type="button" (click)="show()">Mostrar</ion-button
          ><button class="text-button" type="button" (click)="clear()">Limpiar</button>
        </div>
        <p class="form-note">Solo tú puedes ver tu información en este dispositivo.</p>
      </div>
    </form>`,
})
export class MisDatosComponent implements OnInit {
  @ViewChild('names') names?: ElementRef<HTMLElement>;
  profile: Profile = this.empty();
  birthDate: Date | null = null;
  today = new Date();
  busy = false;
  error = '';
  levels = ['Básica', 'Media', 'Técnica', 'Profesional', 'Postgrado'];
  constructor(
    public auth: AuthService,
    private db: DBTask,
    private animation: AnimationController,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  private empty(): Profile {
    return { firstName: '', lastName: '', education: '', birthDate: '' };
  }
  async ngOnInit(): Promise<void> {
    try {
      const saved = await this.db.profile(this.auth.user);
      if (saved) {
        this.profile = saved;
        this.birthDate = saved.birthDate ? new Date(saved.birthDate + 'T12:00:00') : null;
      }
    } catch {
      this.error = 'No se pudo leer el perfil guardado.';
    } finally {
      this.cdr.markForCheck();
    }
  }
  async save(): Promise<void> {
    if (
      !this.profile.firstName.trim() ||
      !this.profile.lastName.trim() ||
      !this.birthDate ||
      this.birthDate > this.today
    ) {
      this.error = 'Completa tus datos y selecciona una fecha válida.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const date = this.birthDate;
      this.profile.birthDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      await this.db.saveProfile(this.auth.user, this.profile);
      await this.ui.message('Perfil guardado en SQLite.');
    } catch {
      this.error = 'No se pudo guardar el perfil.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async clear(): Promise<void> {
    this.profile = this.empty();
    this.birthDate = null;
    if (this.names) {
      const animation = this.animation
        .create()
        .addElement(this.names.nativeElement)
        .duration(1000)
        .iterations(1)
        .fromTo('transform', 'translateX(-30px)', 'translateX(0px)');
      await animation.play();
      animation.destroy();
    }
  }
  async show(): Promise<void> {
    await this.ui.show(
      'Mis datos',
      `Nombre: ${this.profile.firstName}\nApellido: ${this.profile.lastName}`,
    );
  }
  async photo(): Promise<void> {
    this.busy = true;
    try {
      const photo = await Camera.getPhoto({
        quality: 65,
        width: 600,
        height: 600,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
        webUseInput: true,
        promptLabelHeader: 'Foto de perfil',
        promptLabelPhoto: 'Elegir foto',
        promptLabelPicture: 'Tomar foto',
      });
      this.profile.photo = photo.dataUrl;
    } catch {
      await this.ui.message(
        'No se agregó una foto. Puedes volver a intentarlo y autorizar la cámara.',
      );
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
