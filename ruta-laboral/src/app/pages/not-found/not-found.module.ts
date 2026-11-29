import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { NotFoundPageRoutingModule } from './not-found-routing.module';

import { NotFoundPage } from './not-found.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, NotFoundPageRoutingModule],
  declarations: [NotFoundPage],
})
export class NotFoundPageModule {}
