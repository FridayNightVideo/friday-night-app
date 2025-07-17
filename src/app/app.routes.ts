import { Routes } from '@angular/router';
import { ERROR_ROUTES, LoginComponent, requiresLogin} from '@devfu/common';
import {MediaDataComponent} from '@app/pages/media/media-data/media-data.component';
import {LotDataComponent} from '@app/pages/lot/lot-data/lot-data.component';
import {MediaViewComponent} from '@app/pages/media/media-view/media-view.component';
import {LotViewComponent} from '@app/pages/lot/lot-view/lot-view.component';
import {MediaEditComponent} from '@app/pages/media/media-edit/media-edit.component';
import {LotEditComponent} from '@app/pages/lot/lot-edit/lot-edit.component';

export const routes: Routes = [
  {path: '', redirectTo: '/media', pathMatch: 'full'},
  {path: 'dashboard', canActivate: [requiresLogin], component: MediaViewComponent},
  {path: 'media', canActivate: [requiresLogin], component: MediaViewComponent},
  {path: 'lot', canActivate: [requiresLogin], component: LotViewComponent},
  {path: 'media/create', canActivate: [requiresLogin], component: MediaDataComponent},
  {path: 'media/:id', canActivate: [requiresLogin], component: MediaEditComponent},
  {path: 'lot/create', canActivate: [requiresLogin], component: LotDataComponent},
  {path: 'lot/:id', canActivate: [requiresLogin], component: LotEditComponent},
  {path: 'login', component: LoginComponent},
  ...ERROR_ROUTES
];
