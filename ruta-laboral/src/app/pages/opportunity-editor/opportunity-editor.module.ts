import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular/lazy';

import { OpportunityEditorPageRoutingModule } from './opportunity-editor-routing.module';

import { OpportunityEditorPage } from './opportunity-editor.page';

@NgModule({
  imports: [SharedModule, FormsModule, IonicModule, OpportunityEditorPageRoutingModule],
  declarations: [OpportunityEditorPage],
})
export class OpportunityEditorPageModule {}
