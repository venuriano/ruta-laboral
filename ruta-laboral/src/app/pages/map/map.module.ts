import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { MapPageRoutingModule } from './map-routing.module';
import { MapPage } from './map.page';

@NgModule({
  imports: [SharedModule, MapPageRoutingModule],
  declarations: [MapPage],
})
export class MapPageModule {}
