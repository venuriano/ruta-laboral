import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { MapPageRoutingModule } from './map-routing.module';

import { MapPage } from './map.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, MapPageRoutingModule],
  declarations: [MapPage],
})
export class MapPageModule {}
