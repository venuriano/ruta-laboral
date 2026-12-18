import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { OpportunitiesPageRoutingModule } from './opportunities-routing.module';
import { OpportunitiesPage } from './opportunities.page';

@NgModule({
  imports: [SharedModule, OpportunitiesPageRoutingModule],
  declarations: [OpportunitiesPage],
})
export class OpportunitiesPageModule {}
