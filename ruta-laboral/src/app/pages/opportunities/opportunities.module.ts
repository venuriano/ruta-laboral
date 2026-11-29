import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { OpportunitiesPageRoutingModule } from './opportunities-routing.module';

import { OpportunitiesPage } from './opportunities.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, OpportunitiesPageRoutingModule],
  declarations: [OpportunitiesPage],
})
export class OpportunitiesPageModule {}
