import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";

import { OpportunityDetailPage } from "./opportunity-detail.page";

const routes: Routes = [
  {
    path: "",
    component: OpportunityDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OpportunityDetailPageRoutingModule {}
