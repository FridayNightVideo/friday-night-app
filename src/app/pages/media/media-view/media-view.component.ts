import {ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonRow,
  IonSearchbar, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgForOf, NgIf} from '@angular/common';
import {MediaService} from '../../../services/media.service';
import {Media} from '../../../models/media.model';
import {Router} from '@angular/router';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow, MatHeaderRowDef, MatNoDataRow, MatRow, MatRowDef, MatTable,
  MatTableDataSource
} from '@angular/material/table';
import {Lot} from '../../../models/lot.model';
import {MatPaginator, MatPaginatorIntl} from '@angular/material/paginator';
import {
  MatCard,
  MatCardAvatar,
  MatCardContent,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle
} from '@angular/material/card';

@Component({
  selector: 'app-media-view',
  templateUrl: './media-view.component.html',
  styleUrls: ['./media-view.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    NavbarComponent,
    FormsModule,
    MatButton,
    MatFormField,
    MatIcon,
    MatIconButton,
    MatInput,
    MatSuffix,
    NgIf,
    ReactiveFormsModule,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatTable,
    MatNoDataRow,
    MatHeaderCellDef,
    MatPaginator,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardSubtitle,
    MatCardTitle,
    NgForOf,
    MatCardAvatar
  ]
})
export class MediaViewComponent  implements OnInit {

  media: Media[] = [];
  public results = [...this.media];
  displayedColumns: string[] = ['title', 'media_type', 'parent', 'lot', 'barcode', 'ordinal', 'quantity', 'media_condition', 'working'];
  dataSource!: MatTableDataSource<Media>;
  searchControl: FormControl<string> = new FormControl<any>('');
  @ViewChild('searchbar') searchbar!: ElementRef<HTMLInputElement>;
  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator = new MatPaginator(new MatPaginatorIntl(), ChangeDetectorRef.prototype);
  //@ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private mediaService: MediaService, protected router: Router) { }

  ngOnInit() {
    this.mediaService.getParents().subscribe(media_entries => {
      this.media = media_entries;
      // this.dataSource = new MatTableDataSource(this.media);
      // this.dataSource.paginator = this.paginator;
      // this.dataSource.filterPredicate = this.filterEntries;
      this.results = this.media;
    })
    this.searchControl.valueChanges.subscribe(value => {
      // this.dataSource.filter = value;
      const query = value.toLowerCase().trim().split(" ").join("") || '';
      this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query) || m.barcode?.toLowerCase().trim().split(" ").join("").includes(query));
    });
  }
  addMedia() {
    this.router.navigateByUrl('/media/create').then();
  }
  // handleInput(event: Event) {
  //   const target = event.target as HTMLIonSearchbarElement;
  //   const query = target.value?.toLowerCase().trim().split(" ").join("") || '';
  //   this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query));
  // }
  filterEntries(data: any, filter: string): boolean {
    const query = filter.toLowerCase().trim().split(" ").join("") || '';
    return data.title.toLowerCase().trim().split(" ").join("").includes(query);
  }
  ionViewWillEnter() {
    if (this.router.url === '/dashboard') {
      this.router.navigateByUrl('/media').then();
    }
    this.searchbar.nativeElement.focus();
    this.mediaService.getParents().subscribe(media_entries => {
      this.media = media_entries;
      // this.dataSource.data = this.media;
      this.results = this.media;
    })
    this.searchControl.valueChanges.subscribe(value => {
      // this.dataSource.filter = value;
      const query = value.toLowerCase().trim().split(" ").join("") || '';
      this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query) || m.barcode?.toLowerCase().trim().split(" ").join("").includes(query));
    });
  }

  protected readonly Media = Media;
  protected readonly Lot = Lot;
}
