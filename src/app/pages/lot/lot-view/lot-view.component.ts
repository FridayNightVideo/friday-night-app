import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonContent,
  IonHeader
} from '@ionic/angular/standalone';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {Lot} from '../../../models/lot.model';
import {LotService} from '../../../services/lot.service';
import {MatFabButton, MatIconButton, MatMiniFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {AuthenticationService, DialogService} from '@devfu/common';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-lot-view',
  templateUrl: './lot-view.component.html',
  styleUrls: ['./lot-view.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    ReactiveFormsModule,
    MatIcon,
    MatFormField,
    MatInput,
    MatIconButton,
    MatSuffix,
    NgIf,
    NgForOf,
    MatCard,
    MatCardTitle,
    MatCardSubtitle,
    MatCardHeader,
    MatCardContent,
    NgClass,
    MatFabButton,
    MatMiniFabButton
  ]
})
export class LotViewComponent  implements OnInit {

  lots: Lot[] = [];
  results: Lot[] = [...this.lots];
  clickedClear: boolean = false;
  // displayedColumns: string[] = ['title', 'acquisition_date', 'cost', 'description'];
  // dataSource!: MatTableDataSource<Lot>;
  page: number = 0;
  newPage: boolean = false;
  pageHeights: number[] = [];
  searchControl: FormControl<string> = new FormControl<any>('');
  style: boolean = false;
  numberOfLots: number = 0;
  @ViewChild('searchbar') searchbar!: ElementRef<HTMLInputElement>;
  @ViewChild('viewpoint') viewpoint!: ElementRef<HTMLDivElement>;
  // @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator = new MatPaginator(new MatPaginatorIntl(), ChangeDetectorRef.prototype);
  //@ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private snackBar:MatSnackBar, private lotService: LotService, protected router: Router, private dialogService: DialogService, protected auth: AuthenticationService) { }

  ngOnInit() {
    this.lotService.getViewLots(this.page, '').subscribe(entries => {
      this.lots = entries;
      // this.dataSource = new MatTableDataSource(this.lots);
      // this.dataSource.paginator = this.paginator;
      // this.dataSource.filterPredicate = this.filterEntries;
      this.results = this.lots;
    });
    this.lotService.getCount('').subscribe(count => {
      this.numberOfLots = count;
    });
    this.searchControl.valueChanges.subscribe(value => {
      // const query = value.toLowerCase().trim().split(" ").join("") || '';
      // this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
      this.page = 0;
      this.newPage = false;
      this.pageHeights = [];
      this.viewpoint.nativeElement.scrollTop = 0;
      const query = value.toLowerCase().trim() || '';
      this.lotService.getViewLots(this.page, query).subscribe(entries => {
        this.lots = entries;
        this.results = this.lots;
      });
      this.lotService.getCount(query).subscribe(count => {
        this.numberOfLots = count;
      })
    });
  }
  addLot() {
    // this.router.navigateByUrl('/lot/create').then();
    this.router.navigateByUrl('/lot/create', {
      state: {
        title: this.searchbar.nativeElement.value
      }
    }).then();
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
    this.page = 0;
    this.newPage = false;
    this.pageHeights = [];
    this.viewpoint.nativeElement.scrollTop = 0;
    this.numberOfLots = 0;
    this.style = false;
    this.searchControl.reset('');
    this.searchbar.nativeElement.focus();
    this.lotService.getViewLots(this.page, '').subscribe(entries => {
      this.lots = entries;
      // this.dataSource.data = this.lots;
      this.results = this.lots;
    })
    // this.searchControl.valueChanges.subscribe(value => {
    //   const query = value.toLowerCase().trim().split(" ").join("") || '';
    //   this.results = this.lots.filter((l) => l.title.toLowerCase().trim().split(" ").join("").includes(query));
    //   // this.dataSource.filter = value;
    // });
  }
  deleteLot(current_lot: Lot) {
    this.clickedClear = true;
    this.dialogService.open<DialogComponent>(DialogComponent, {
      data: {
        title: "Delete Lot?",
        content: "Are you sure you want to permanently delete this lot?",
        positive_action: "Confirm",
        negative_action: "Cancel"
      }
    }).subscribe(dialog => {
      if (dialog === 'confirm') {
        this.lotService.deleteLot(current_lot.id).subscribe({
          next: () => {
            // this.router.navigate([this.back]).then(() => {
            //     this.snackBar.open(`Contact '${this.contact.name}' deleted`, 'Dismiss');
            //   }
            // );
            this.lotService.getViewLots(this.page, '').subscribe(media_entries => {
              this.lots = media_entries;
              this.results = this.lots;
            });
            this.lotService.getCount('').subscribe(count => {
              this.numberOfLots = count;
            });
            this.snackBar.open(`Lot '${current_lot.title}' deleted`, 'Dismiss');
          }, error: (err) => {
            console.log(err);
          }
        });
      }
    })
  }
  view(current_lot: Lot) {
    if (!this.clickedClear) {
      this.router.navigateByUrl(`/lot/${current_lot.id}`).then();
    }
    this.clickedClear = false;
  }
  addStyling() {
    this.style = true;
  }
  removeStyling() {
    this.style = false;
  }
  getStyle(): string {
    if (this.style) {
      return 'no_click_lots';
    }
    else {
      return 'lots';
    }
  }
  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login').then();
  }
  add_media() {
    this.router.navigateByUrl('/media').then();
  }
  add_lot() {
    location.reload();
  }
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) {
      this.router.navigateByUrl('/lot/create', {
        state: {
          title: this.searchbar.nativeElement.value
        }
      }).then();
    }
  }
  viewScroll(event: any) {
    if (this.page > 1 && event.target.scrollTop < 1 && !this.newPage) {
      this.newPage = true;
      this.page--;
      this.pageHeights.pop();
      this.lotService.getViewLots(this.page, this.searchControl.value).subscribe(entries => {
        if (this.page % 2 == 0) {
          // this.viewpoint.nativeElement.scrollTop = this.pageHeight;
          this.viewpoint.nativeElement.scrollTop = this.pageHeights[this.page-1];
        }
        else {
          this.viewpoint.nativeElement.scrollTop = this.pageHeights[this.page-1]-50;
          // this.viewpoint.nativeElement.scrollTop = this.pageHeight-50;
        }
        this.lots = entries;
        this.results = this.lots;
        this.newPage = false;
      });
    }
    const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
    if (limit < 1 && !this.newPage) {
      this.newPage = true;
      this.page++;
      if (this.page*15 < this.numberOfLots) {
        if (this.pageHeights.length == 0) {
          this.pageHeights.push(event.target.scrollHeight);
          // this.pageHeight = event.target.scrollHeight;
        }
        else {
          this.pageHeights.push(event.target.scrollHeight-this.pageHeights[this.page-2]);
        }
        this.lotService.getViewLots(this.page, this.searchControl.value).subscribe(entries => {
          if (this.page > 1) {
            if (this.page % 2 == 0) {
              this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.pageHeights[this.page-2]+50;
            }
            else {
              this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.pageHeights[this.page-2];
            }
          }
          this.lots = entries;
          this.results = this.lots;
          this.newPage = false;
        });
      }
      else {
        this.page--;
        this.newPage = false;
      }
    }
  }
  protected readonly Lot = Lot;
}
