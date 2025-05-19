import {Component, OnInit, ViewChild} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput, IonItem, IonLabel, IonList,
  IonRow, IonSearchbar, IonTextarea, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {NgForOf} from '@angular/common';
import {Lot} from '../../../models/lot.model';
import {LotService} from '../../../services/lot.service';

@Component({
  selector: 'app-lot-view',
  templateUrl: './lot-view.component.html',
  styleUrls: ['./lot-view.component.scss'],
  imports: [
    IonButton,
    IonButtons,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonRow,
    IonToolbar,
    NavbarComponent,
    ReactiveFormsModule,
    IonSearchbar,
    NgForOf
  ]
})
export class LotViewComponent  implements OnInit {

  lots: Lot[] = [];
  public results = [...this.lots];
  @ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private lotService: LotService, protected router: Router) { }

  ngOnInit() {
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
      this.results = this.lots;
    })
  }
  addLot() {
    this.router.navigateByUrl('/lot/create').then();
  }
  handleInput(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase().trim().split(" ").join("") || '';
    this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
  }
  ionViewWillEnter() {
    this.searchbar.setFocus().then();
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
      this.results = this.lots;
    })
  }

  protected readonly Lot = Lot;
}
