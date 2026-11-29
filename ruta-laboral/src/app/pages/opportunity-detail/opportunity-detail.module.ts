import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { OpportunityDetailPageRoutingModule } from './opportunity-detail-routing.module';

import { OpportunityDetailPage } from './opportunity-detail.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, OpportunityDetailPageRoutingModule],
  declarations: [OpportunityDetailPage],
})
export class OpportunityDetailPageModule {}
