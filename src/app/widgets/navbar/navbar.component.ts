import { Component } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {AuthenticationService, User} from '@devfu/common';
import {MatCardModule} from '@angular/material/card';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatButton} from '@angular/material/button';
import {IonHeader, IonRouterLink, IonToolbar} from '@ionic/angular/standalone';
import {LotDataComponent} from '../../pages/lot/lot-data/lot-data.component';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
  imports: [MatCardModule, MatToolbarModule, MatButton, IonToolbar]
})
export class NavbarComponent {

  constructor(protected router: Router, protected  auth: AuthenticationService) { }
  logout() {
      this.auth.logout();
      this.router.navigateByUrl('/login').then();
  }
  add_media() {
    if (this.router.url === '/media') {
      location.reload();
    }
    else {
      this.router.navigateByUrl('/media').then();
    }
  }
  add_lot() {
    if (this.router.url === '/lot') {
      location.reload();
    }
    else {
      this.router.navigateByUrl('/lot').then();
    }
  }
}
