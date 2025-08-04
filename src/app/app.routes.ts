import { Routes } from '@angular/router';
import { ERROR_ROUTES, LoginComponent, requiresLogin} from '@devfu/common';
import {MediaDataComponent} from '@app/pages/media/media-data/media-data.component';
import {LotDataComponent} from '@app/pages/lot/lot-data/lot-data.component';
import {MediaViewComponent} from '@app/pages/media/media-view/media-view.component';
import {LotViewComponent} from '@app/pages/lot/lot-view/lot-view.component';
import {MediaEditComponent} from '@app/pages/media/media-edit/media-edit.component';
import {LotEditComponent} from '@app/pages/lot/lot-edit/lot-edit.component';
import {MediaDetailsComponent} from '@app/pages/media/media-details/media-details.component';
import {LotDetailsComponent} from '@app/pages/lot/lot-details/lot-details.component';

export const routes: Routes = [
  {path: '', redirectTo: '/media', pathMatch: 'full'},
  {path: 'dashboard', redirectTo: '/media', pathMatch: 'full'},
  {path: 'media', canActivate: [requiresLogin], component: MediaViewComponent},
  {path: 'lot', canActivate: [requiresLogin], component: LotViewComponent},
  {path: 'media/create', canActivate: [requiresLogin], component: MediaDataComponent},
  {path: 'media/edit/:id', canActivate: [requiresLogin], component: MediaEditComponent},
  {path: 'media/:id', canActivate: [requiresLogin], component: MediaDetailsComponent},
  {path: 'lot/create', canActivate: [requiresLogin], component: LotDataComponent},
  {path: 'lot/edit/:id', canActivate: [requiresLogin], component: LotEditComponent},
  {path: 'lot/:id', canActivate: [requiresLogin], component: LotDetailsComponent},
  {path: 'login', component: LoginComponent},
  ...ERROR_ROUTES
];
