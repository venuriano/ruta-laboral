import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OpportunityEditorPage } from './opportunity-editor.page';

const routes: Routes = [
  {
    path: '',
    component: OpportunityEditorPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OpportunityEditorPageRoutingModule {}
