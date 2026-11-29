import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { DBTask } from '../core/dbtask.service';
import { Certification, LocalRecord } from '../core/models';
import { UiService } from '../core/ui.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-certificaciones',
  standalone: false,
  template: ` <div class="section-heading">
      <div>
        <span class="eyebrow">03 / MIS LOGROS</span>
        <h2>Aprender abre puertas.</h2>
        <p>Reúne tus certificaciones en un solo lugar.</p>
      </div>
      <span class="pill">{{ records.length }} certificaciones</span>
    </div>
    <div class="split-layout">
      <form #form="ngForm" (ngSubmit)="save()" class="form-fields panel">
        <h3>{{ editing ? 'Editar certificación' : 'Agregar certificación' }}</h3>
        <label
          >Nombre del certificado<ion-input
            name="name"
            [(ngModel)]="model.name"
            required
            maxlength="120"
            fill="outline"
          ></ion-input></label
        ><label
          >Fecha de obtención<input
            name="obtained"
            type="date"
            [(ngModel)]="model.obtained"
            required
            [max]="today" /></label
        ><ion-checkbox name="expires" [(ngModel)]="model.expires" (ionChange)="model.expiry = ''"
          >Este certificado vence</ion-checkbox
        ><label *ngIf="model.expires"
          >Fecha de vencimiento<input
            name="expiry"
            type="date"
            [(ngModel)]="model.expiry"
            required
            [min]="model.obtained"
        /></label>
        <p class="error" *ngIf="error" role="alert">{{ error }}</p>
        <div class="actions">
          <ion-button type="submit" [disabled]="form.invalid || busy">{{
            editing ? 'Guardar cambios' : 'Agregar certificación'
          }}</ion-button><button
            *ngIf="editing"
            type="button"
            class="text-button"
            (click)="reset()"
          >
            Cancelar
          </button>
        </div>
      </form>
      <div>
        <article class="record-card" *ngFor="let item of records">
          <span class="record-icon">✧</span>
          <div>
            <span class="eyebrow">{{ item.data.obtained | date: 'dd MMM yyyy' }}</span>
            <h3>{{ item.data.name }}</h3>
            <p>
              {{
                item.data.expires
                  ? 'Vence el ' + (item.data.expiry | date: 'dd/MM/yyyy')
                  : 'Sin vencimiento'
              }}
            </p>
            <button class="text-button" (click)="edit(item)">Editar</button
            ><button class="text-button danger" (click)="remove(item.id)">Eliminar</button>
          </div>
        </article>
        <div class="empty-state" *ngIf="!records.length">
          <span>✧</span>
          <h3>Haz visibles tus logros</h3>
          <p>Agrega tu primera certificación.</p>
        </div>
      </div>
    </div>`,
})
export class CertificacionesComponent implements OnInit {
  records: LocalRecord<Certification>[] = [];
  model = this.empty();
  editing?: number;
  error = '';
  busy = false;
  today = new Date().toLocaleDateString('en-CA');
  constructor(
    private auth: AuthService,
    private db: DBTask,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  private empty(): Certification {
    return { name: '', obtained: '', expires: false, expiry: '' };
  }
  async ngOnInit(): Promise<void> {
    try {
      this.records = await this.db.records(this.auth.user, 'certification');
    } catch {
      this.error = 'No se pudieron leer tus certificaciones.';
    } finally {
      this.cdr.markForCheck();
    }
  }
  reset(): void {
    this.model = this.empty();
    this.editing = undefined;
    this.error = '';
  }
  edit(item: LocalRecord<Certification>): void {
    this.model = { ...item.data };
    this.editing = item.id;
  }
  async save(): Promise<void> {
    const m = this.model;
    if (
      !m.name.trim() ||
      !m.obtained ||
      m.obtained > this.today ||
      (m.expires && (!m.expiry || m.expiry < m.obtained))
    ) {
      this.error = 'Revisa el nombre y el orden de las fechas.';
      return;
    }
    this.busy = true;
    try {
      await this.db.saveRecord(
        this.auth.user,
        'certification',
        { ...m, expiry: m.expires ? m.expiry : '' },
        this.editing,
      );
      this.reset();
      await this.ngOnInit();
      await this.ui.message('Certificación guardada.');
    } catch {
      this.error = 'No se pudo guardar.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async remove(id: number): Promise<void> {
    if (await this.ui.confirm('¿Eliminar esta certificación?')) {
      try {
        await this.db.deleteRecord(this.auth.user, 'certification', id);
        if (this.editing === id) this.reset();
        await this.ngOnInit();
      } catch {
        this.error = 'No se pudo eliminar.';
      }
    }
  }
}
