import { Routes } from '@angular/router';
import { ERROR_ROUTES, LoginComponent, requiresLogin} from '@devfu/common';
import {DashboardComponent} from './pages/dashboard/dashboard.component';
import {MediaDataComponent} from './pages/media/media-data/media-data.component';
import {LotDataComponent} from './pages/lot/lot-data/lot-data.component';

export const routes: Routes = [
  {path: '', redirectTo: '/dashboard', pathMatch: 'full'},
  {path: 'dashboard', canActivate: [requiresLogin], component: DashboardComponent},
  {path: 'media_view', canActivate: [requiresLogin], component: MediaDataComponent},

  {path: 'media_entry', canActivate: [requiresLogin], component: MediaDataComponent},
  {path: 'lot_entry', canActivate: [requiresLogin], component: LotDataComponent},
  {path: 'login', component: LoginComponent},
  ...ERROR_ROUTES
];
