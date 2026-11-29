import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ApiResult, Opportunity } from '../../core/models';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-opportunities',
  templateUrl: 'opportunities.page.html',
  standalone: false,
})
export class OpportunitiesPage {
  result?: ApiResult<Opportunity[]>;
  busy = false;
  error = '';
  query = '';
  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef,
  ) {}
  ionViewWillEnter(): void {
    void this.load();
  }
  get filtered(): Opportunity[] {
    return (this.result?.data ?? []).filter((item) =>
      `${item.title} ${item.company} ${item.location}`
        .toLocaleLowerCase()
        .includes(this.query.toLocaleLowerCase()),
    );
  }
  async load(): Promise<void> {
    this.busy = true;
    this.error = '';
    try {
      this.result = await this.api.opportunities();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo consultar la API.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
