import {Component} from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import {IonContent, IonHeader, IonInput} from '@ionic/angular/standalone';
import {NavbarComponent} from '../widgets/navbar/navbar.component';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
  imports: [MatCardModule, IonContent, IonHeader, NavbarComponent, IonInput]
})
export class DashboardComponent {
  constructor() {}
}
