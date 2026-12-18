import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { OpportunityDetailPageRoutingModule } from './opportunity-detail-routing.module';
import { OpportunityDetailPage } from './opportunity-detail.page';

@NgModule({
  imports: [SharedModule, OpportunityDetailPageRoutingModule],
  declarations: [OpportunityDetailPage],
})
export class OpportunityDetailPageModule {}
