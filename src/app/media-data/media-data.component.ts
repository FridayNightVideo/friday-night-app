import { Component } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonRow, IonTextarea, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../widgets/navbar/navbar.component';

@Component({
  selector: 'app-media-data',
  templateUrl: './media-data.component.html',
  styleUrls: ['./media-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonInput,
    NavbarComponent,
    IonButton,
    IonButtons,
    IonCol,
    IonGrid,
    IonRow,
    IonTextarea,
    IonToolbar
  ]
})
export class MediaDataComponent {

  constructor() { }

}
