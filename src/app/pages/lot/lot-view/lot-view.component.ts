import {ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonRow, IonSearchbar, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {NgForOf, NgIf} from '@angular/common';
import {Lot} from '../../../models/lot.model';
import {LotService} from '../../../services/lot.service';
import {MatButton, MatFabButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef, MatHeaderRow,
  MatHeaderRowDef, MatNoDataRow, MatRow, MatRowDef,
  MatTable, MatTableDataSource
} from '@angular/material/table';
import {MatPaginator, MatPaginatorIntl} from '@angular/material/paginator';
import {MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';

@Component({
  selector: 'app-lot-view',
  templateUrl: './lot-view.component.html',
  styleUrls: ['./lot-view.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    NavbarComponent,
    ReactiveFormsModule,
    MatIcon,
    MatButton,
    MatTable,
    MatHeaderCell,
    MatCell,
    MatColumnDef,
    MatHeaderCellDef,
    MatCellDef,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRow,
    MatRowDef,
    MatNoDataRow,
    MatFormField,
    MatInput,
    MatIconButton,
    MatSuffix,
    NgIf,
    MatPaginator,
    NgForOf,
    MatCard,
    MatCardTitle,
    MatCardSubtitle,
    MatCardHeader,
    MatCardContent
  ]
})
export class LotViewComponent  implements OnInit {

  lots: Lot[] = [];
  results: Lot[] = [...this.lots];
  displayedColumns: string[] = ['title', 'acquisition_date', 'cost', 'description'];
  dataSource!: MatTableDataSource<Lot>;
  searchControl: FormControl<string> = new FormControl<any>('');
  @ViewChild('searchbar') searchbar!: ElementRef<HTMLInputElement>;
  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator = new MatPaginator(new MatPaginatorIntl(), ChangeDetectorRef.prototype);
  //@ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private lotService: LotService, protected router: Router) { }

  ngOnInit() {
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
      // this.dataSource = new MatTableDataSource(this.lots);
      // this.dataSource.paginator = this.paginator;
      // this.dataSource.filterPredicate = this.filterEntries;
      this.results = this.lots;
    })
    this.searchControl.valueChanges.subscribe(value => {
      // this.dataSource.filter = value;
      const query = value.toLowerCase().trim().split(" ").join("") || '';
      this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
    });
  }
  addLot() {
    this.router.navigateByUrl('/lot/create').then();
  }
  /*handleInput(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase().trim().split(" ").join("") || '';
    this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
  }*/
  filterEntries(data: any, filter: string): boolean {
    const query = filter.toLowerCase().trim().split(" ").join("") || '';
    return data.title.toLowerCase().trim().split(" ").join("").includes(query);
  }
  ionViewWillEnter() {
    //this.searchbar.setFocus().then();
    this.searchbar.nativeElement.focus();
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
      // this.dataSource.data = this.lots;
      this.results = this.lots;
    })
    this.searchControl.valueChanges.subscribe(value => {
      const query = value.toLowerCase().trim().split(" ").join("") || '';
      this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
      // this.dataSource.filter = value;
    });
  }

  protected readonly Lot = Lot;
}
