import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ApiResult, Opportunity } from '../../core/models';
import { UiService } from '../../core/ui.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-opportunity-detail',
  templateUrl: 'opportunity-detail.page.html',
  standalone: false,
})
export class OpportunityDetailPage {
  result?: ApiResult<Opportunity>;
  error = '';
  busy = false;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  async ionViewWillEnter(): Promise<void> {
    this.busy = true;
    this.error = '';
    this.result = undefined;
    try {
      this.result = await this.api.opportunity(this.route.snapshot.paramMap.get('id')!);
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo cargar la oportunidad.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async remove(): Promise<void> {
    if (!this.result || !(await this.ui.confirm('¿Eliminar esta oportunidad del tablero?'))) return;
    this.busy = true;
    try {
      await this.api.deleteOpportunity(this.result.data.id);
      await this.ui.message('Oportunidad eliminada en el servidor.');
      await this.router.navigateByUrl('/opportunities');
    } catch {
      this.error = 'No se pudo eliminar. Comprueba la conexión con el servidor.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
