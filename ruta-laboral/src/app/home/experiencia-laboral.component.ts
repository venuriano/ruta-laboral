import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { DBTask } from '../core/dbtask.service';
import { Experience, LocalRecord } from '../core/models';
import { UiService } from '../core/ui.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-experiencia-laboral',
  standalone: false,
  template: ` <div class="section-heading">
      <div>
        <span class="eyebrow">02 / MI RECORRIDO</span>
        <h2>Tu experiencia cuenta.</h2>
        <p>Registra los lugares donde has crecido.</p>
      </div>
      <span class="pill">{{ records.length }} experiencias</span>
    </div>
    <div class="split-layout">
      <form #form="ngForm" (ngSubmit)="save()" class="form-fields panel">
        <h3>{{ editing ? 'Editar experiencia' : 'Agregar experiencia' }}</h3>
        <label
          >Empresa<ion-input
            name="company"
            [(ngModel)]="model.company"
            required
            maxlength="100"
            fill="outline"
          ></ion-input></label
        ><label
          >Cargo<ion-input
            name="role"
            [(ngModel)]="model.role"
            required
            maxlength="100"
            fill="outline"
          ></ion-input></label
        ><label
          >Año de inicio<ion-input
            name="start"
            type="number"
            [(ngModel)]="model.startYear"
            required
            min="1950"
            [max]="year"
            fill="outline"
          ></ion-input></label
        ><ion-checkbox name="current" [(ngModel)]="model.current" (ionChange)="model.endYear = null"
          >Actualmente trabajo aquí</ion-checkbox
        ><label *ngIf="!model.current"
          >Año de término<ion-input
            name="end"
            type="number"
            [(ngModel)]="model.endYear"
            required
            [min]="model.startYear"
            [max]="year"
            fill="outline"
          ></ion-input
        ></label>
        <p *ngIf="error" class="error" role="alert">{{ error }}</p>
        <div class="actions">
          <ion-button type="submit" [disabled]="form.invalid || busy">{{
            editing ? 'Guardar cambios' : 'Agregar experiencia'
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
          <span class="record-icon">↗</span>
          <div>
            <span class="eyebrow"
              >{{ item.data.startYear }} —
              {{ item.data.current ? 'Actualidad' : item.data.endYear }}</span
            >
            <h3>{{ item.data.role }}</h3>
            <p>{{ item.data.company }}</p>
            <button class="text-button" (click)="edit(item)">Editar</button
            ><button class="text-button danger" (click)="remove(item.id)">Eliminar</button>
          </div>
        </article>
        <div class="empty-state" *ngIf="!records.length">
          <span>↗</span>
          <h3>Tu recorrido empieza aquí</h3>
          <p>Agrega tu primera experiencia laboral.</p>
        </div>
      </div>
    </div>`,
})
export class ExperienciaLaboralComponent implements OnInit {
  records: LocalRecord<Experience>[] = [];
  model = this.empty();
  editing?: number;
  error = '';
  busy = false;
  year = new Date().getFullYear();
  constructor(
    private auth: AuthService,
    private db: DBTask,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  private empty(): Experience {
    return {
      company: '',
      role: '',
      startYear: new Date().getFullYear(),
      current: true,
      endYear: null,
    };
  }
  async ngOnInit(): Promise<void> {
    try {
      this.records = await this.db.records(this.auth.user, 'experience');
    } catch {
      this.error = 'No se pudo cargar la experiencia.';
    } finally {
      this.cdr.markForCheck();
    }
  }
  reset(): void {
    this.model = this.empty();
    this.editing = undefined;
    this.error = '';
  }
  edit(item: LocalRecord<Experience>): void {
    this.model = { ...item.data };
    this.editing = item.id;
  }
  async save(): Promise<void> {
    const m = this.model;
    if (
      !m.company.trim() ||
      !m.role.trim() ||
      !Number.isInteger(Number(m.startYear)) ||
      m.startYear < 1950 ||
      m.startYear > this.year ||
      (!m.current &&
        (!m.endYear ||
          !Number.isInteger(Number(m.endYear)) ||
          m.endYear < m.startYear ||
          m.endYear > this.year))
    ) {
      this.error = 'Revisa empresa, cargo y el orden de los años.';
      return;
    }
    this.busy = true;
    try {
      await this.db.saveRecord(
        this.auth.user,
        'experience',
        { ...m, endYear: m.current ? null : m.endYear },
        this.editing,
      );
      this.reset();
      await this.ngOnInit();
      await this.ui.message('Experiencia guardada.');
    } catch {
      this.error = 'No se pudo guardar.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async remove(id: number): Promise<void> {
    if (await this.ui.confirm('¿Eliminar esta experiencia?')) {
      try {
        await this.db.deleteRecord(this.auth.user, 'experience', id);
        if (this.editing === id) this.reset();
        await this.ngOnInit();
      } catch {
        this.error = 'No se pudo eliminar.';
      }
    }
  }
}
