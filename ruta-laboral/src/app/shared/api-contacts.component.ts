import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ApiService } from '../core/api.service';
import { ApiResult, ApiUser } from '../core/models';
import { UiService } from '../core/ui.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-api-contacts',
  standalone: false,
  template: ` <section style="margin:30px 0">
    <div class="section-heading">
      <div>
        <span class="eyebrow">RED DE CONTACTOS · DEMOSTRACIÓN</span>
        <h2>Contactos del tablero.</h2>
        <p>
          Datos ficticios compartidos en el servidor. Son independientes de tu cuenta de acceso.
        </p>
      </div>
      <ion-button fill="outline" (click)="load()" [disabled]="busy">Cargar contactos</ion-button>
    </div>
    <p class="error" *ngIf="error" role="alert">{{ error }}</p>
    <p class="notice" *ngIf="result?.cached">Mostrando contactos guardados sin conexión.</p>
    <div class="split-layout" *ngIf="result">
      <form #form="ngForm" class="panel form-fields" (ngSubmit)="save()">
        <h3>{{ editing ? 'Editar contacto' : 'Nuevo contacto' }}</h3>
        <label
          >Nombre del contacto<ion-input
            name="contactName"
            [(ngModel)]="model.name"
            required
            maxlength="100"
            fill="outline"
          ></ion-input></label
        ><label
          >Correo del contacto<ion-input
            name="contactEmail"
            [(ngModel)]="model.email"
            required
            email
            type="email"
            maxlength="150"
            fill="outline"
          ></ion-input
        ></label>
        <div class="actions">
          <ion-button type="submit" [disabled]="form.invalid || busy || result.cached"
            >Guardar contacto</ion-button
          ><button class="text-button" *ngIf="editing" type="button" (click)="reset()">
            Cancelar
          </button>
        </div>
      </form>
      <div>
        <article class="record-card" *ngFor="let item of result.data">
          <div>
            <h3>{{ item.name }}</h3>
            <p>{{ item.email }}</p>
            <button class="text-button" (click)="edit(item.id)" [disabled]="busy || result.cached">
              Consultar y editar contacto</button
            ><button
              class="text-button danger"
              (click)="remove(item.id)"
              [disabled]="busy || result.cached"
            >
              Eliminar contacto
            </button>
          </div>
        </article>
        <p *ngIf="!result.data.length">Aún no hay contactos.</p>
      </div>
    </div>
  </section>`,
})
export class ApiContactsComponent {
  result?: ApiResult<ApiUser[]>;
  model = { name: '', email: '' };
  editing?: string;
  busy = false;
  error = '';
  constructor(
    private api: ApiService,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  async load(): Promise<void> {
    this.busy = true;
    this.error = '';
    try {
      this.result = await this.api.users();
    } catch {
      this.error = 'No se pudieron cargar los contactos del servidor.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  reset(): void {
    this.model = { name: '', email: '' };
    this.editing = undefined;
  }
  async edit(id: string): Promise<void> {
    this.busy = true;
    try {
      const user = await this.api.user(id);
      this.model = { name: user.name, email: user.email };
      this.editing = user.id;
    } catch {
      this.error = 'No se pudo consultar el contacto por ID.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async save(): Promise<void> {
    this.busy = true;
    this.error = '';
    try {
      await this.api.saveUser(this.model, this.editing);
      this.reset();
      await this.load();
      await this.ui.message('Contacto guardado en el servidor.');
    } catch {
      this.error = 'No se pudo guardar el contacto. Revisa tu conexión.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async remove(id: string): Promise<void> {
    if (!(await this.ui.confirm('¿Eliminar este contacto del tablero?'))) return;
    this.busy = true;
    try {
      await this.api.deleteUser(id);
      if (this.editing === id) this.reset();
      await this.load();
    } catch {
      this.error = 'No se pudo eliminar el contacto.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
