import { Component } from '@angular/core';
import {
  IonButton, IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonRow,
  IonTextarea, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../widgets/navbar/navbar.component';

@Component({
  selector: 'app-lot-data',
  templateUrl: './lot-data.component.html',
  styleUrls: ['./lot-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonInput,
    NavbarComponent,
    IonGrid,
    IonRow,
    IonCol,
    IonTextarea,
    IonButton,
    IonButtons,
    IonToolbar
  ]
})
export class LotDataComponent {

  constructor() { }
  customCounterFormatter(inputLength: number, maxLength: number) {
    return `${maxLength - inputLength} characters remaining`;
  }

}
