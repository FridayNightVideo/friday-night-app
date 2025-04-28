import { Component, OnInit } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {AuthenticationService, User} from '@devfu/common';
import {MatCardModule} from '@angular/material/card';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatButton} from '@angular/material/button';
import {IonHeader, IonRouterLink, IonToolbar} from '@ionic/angular/standalone';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
  imports: [MatCardModule, MatToolbarModule, MatButton, IonRouterLink, RouterLink, IonHeader, IonToolbar]
})
export class NavbarComponent {

  constructor(protected router: Router, protected  auth: AuthenticationService) { }
  logout() {
      this.auth.logout();
      this.router.navigateByUrl('/login').then();
  }
}
