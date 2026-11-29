import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then((m) => m.LoginPageModule),
  },
  {
    path: 'register',
    loadChildren: () =>
      import('./pages/register/register.module').then((m) => m.RegisterPageModule),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadChildren: () => import('./home/home.module').then((m) => m.HomePageModule),
  },
  {
    path: 'opportunities/new',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/opportunity-editor/opportunity-editor.module').then(
        (m) => m.OpportunityEditorPageModule,
      ),
  },
  {
    path: 'opportunities/:id/edit',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/opportunity-editor/opportunity-editor.module').then(
        (m) => m.OpportunityEditorPageModule,
      ),
  },
  {
    path: 'opportunities/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/opportunity-detail/opportunity-detail.module').then(
        (m) => m.OpportunityDetailPageModule,
      ),
  },
  {
    path: 'opportunities',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/opportunities/opportunities.module').then((m) => m.OpportunitiesPageModule),
  },
  {
    path: 'posts',
    canActivate: [authGuard],
    loadChildren: () => import('./pages/posts/posts.module').then((m) => m.PostsPageModule),
  },
  {
    path: 'map',
    canActivate: [authGuard],
    loadChildren: () => import('./pages/map/map.module').then((m) => m.MapPageModule),
  },
  {
    path: 'settings',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/settings/settings.module').then((m) => m.SettingsPageModule),
  },
  {
    path: '**',
    loadChildren: () =>
      import('./pages/not-found/not-found.module').then((m) => m.NotFoundPageModule),
  },
];
@NgModule({ imports: [RouterModule.forRoot(routes)], exports: [RouterModule] })
export class AppRoutingModule {}
