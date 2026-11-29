import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Opportunity } from '../../core/models';
import { UiService } from '../../core/ui.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-opportunity-editor',
  templateUrl: 'opportunity-editor.page.html',
  standalone: false,
})
export class OpportunityEditorPage {
  id?: string;
  model: Omit<Opportunity, 'id'> = {
    title: '',
    company: '',
    location: '',
    modality: 'Híbrido',
    description: '',
  };
  busy = false;
  error = '';
  cached = false;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  async ionViewWillEnter(): Promise<void> {
    this.id = this.route.snapshot.paramMap.get('id') ?? undefined;
    if (this.id) {
      this.busy = true;
      try {
        const result = await this.api.opportunity(this.id);
        this.model = { ...result.data };
        this.cached = result.cached;
      } catch {
        this.error = 'No se pudo cargar el registro. Regresa e intenta otra vez.';
        this.cached = true;
      } finally {
        this.busy = false;
        this.cdr.markForCheck();
      }
    }
  }
  async save(): Promise<void> {
    if (Object.values(this.model).some((value) => !String(value).trim())) {
      this.error = 'Completa todos los campos.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      await this.api.saveOpportunity(this.model, this.id);
      await this.ui.message('Oportunidad guardada en el servidor.');
      await this.router.navigateByUrl('/opportunities');
    } catch {
      this.error = 'No se guardó. Revisa la conexión con la API e intenta nuevamente.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
