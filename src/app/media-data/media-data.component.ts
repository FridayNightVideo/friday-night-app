import { Component } from '@angular/core';
import {IonContent, IonHeader, IonInput} from '@ionic/angular/standalone';
import {NavbarComponent} from '../widgets/navbar/navbar.component';

@Component({
  selector: 'app-media-data',
  templateUrl: './media-data.component.html',
  styleUrls: ['./media-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonInput,
    NavbarComponent
  ]
})
export class MediaDataComponent {

  constructor() { }

}
