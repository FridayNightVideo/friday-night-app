import { Routes } from '@angular/router';
import { ERROR_ROUTES, LoginComponent, requiresLogin} from '@devfu/common';
import {MediaDataComponent} from './pages/media/media-data/media-data.component';
import {LotDataComponent} from './pages/lot/lot-data/lot-data.component';
import {MediaViewComponent} from './pages/media/media-view/media-view.component';
import {LotViewComponent} from './pages/lot/lot-view/lot-view.component';
import {MediaEditComponent} from './pages/media/media-edit/media-edit.component';

export const routes: Routes = [
  {path: '', redirectTo: '/media', pathMatch: 'full'},
  {path: 'dashboard', canActivate: [requiresLogin], component: MediaViewComponent},
  {path: 'media', canActivate: [requiresLogin], component: MediaViewComponent},
  {path: 'lot', canActivate: [requiresLogin], component: LotViewComponent},
  {path: 'media/:id', canActivate: [requiresLogin], component: MediaEditComponent},
  {path: 'media/create', canActivate: [requiresLogin], component: MediaDataComponent},
  {path: 'lot/create', canActivate: [requiresLogin], component: LotDataComponent},
  {path: 'login', component: LoginComponent},
  ...ERROR_ROUTES
];
