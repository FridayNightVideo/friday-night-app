import { Routes } from '@angular/router';
import { ERROR_ROUTES, LoginComponent, requiresLogin} from '@devfu/common';
import {DashboardComponent} from './dashboard/dashboard.component';

export const routes: Routes = [
  {path: '', redirectTo: '/dashboard', pathMatch: 'full'},
  {path: 'dashboard', canActivate: [requiresLogin], component: DashboardComponent},
  {path: 'login', component: LoginComponent},
  ...ERROR_ROUTES
];
