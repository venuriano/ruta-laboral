import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { HomePage } from './home.page';
import { MisDatosComponent } from './mis-datos.component';
import { ExperienciaLaboralComponent } from './experiencia-laboral.component';
import { CertificacionesComponent } from './certificaciones.component';
@NgModule({
  declarations: [
    HomePage,
    MisDatosComponent,
    ExperienciaLaboralComponent,
    CertificacionesComponent,
  ],
  imports: [
    SharedModule,
    RouterModule.forChild([
      {
        path: '',
        component: HomePage,
        children: [
          { path: '', redirectTo: 'mis-datos', pathMatch: 'full' },
          { path: 'mis-datos', component: MisDatosComponent },
          { path: 'experiencia', component: ExperienciaLaboralComponent },
          { path: 'certificaciones', component: CertificacionesComponent },
        ],
      },
    ]),
  ],
})
export class HomePageModule {}
