import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonContent,
  IonHeader
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {MediaService} from '../../../services/media.service';
import {Router} from '@angular/router';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {Lot} from '../../../models/lot.model';
import {
  MatCard,
  MatCardAvatar,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle
} from '@angular/material/card';
import {DialogService} from '@devfu/common';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MediaView} from '../../../models/media-view.model';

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
    MatCard,
    MatCardHeader,
    MatCardSubtitle,
    MatCardTitle,
    NgForOf,
    MatCardAvatar,
    NgClass
  ]
})
export class MediaViewComponent  implements OnInit {

  media: MediaView[] = [];
  public results = [...this.media];
  clickedClear: boolean = false;
  // displayedColumns: string[] = ['title', 'media_type', 'parent', 'lot', 'barcode', 'ordinal', 'quantity', 'media_condition', 'working'];
  // dataSource!: MatTableDataSource<Media>;
  searchControl: FormControl<string> = new FormControl<any>('');
  style: boolean = false;
  @ViewChild('searchbar') searchbar!: ElementRef<HTMLInputElement>;
  // @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator = new MatPaginator(new MatPaginatorIntl(), ChangeDetectorRef.prototype);
  //@ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private snackBar:MatSnackBar, private mediaService: MediaService, protected router: Router, private dialogService: DialogService) { }

  ngOnInit() {
    this.mediaService.getParents().subscribe(media_entries => {
      this.media = media_entries;
      // this.dataSource = new MatTableDataSource(this.media);
      // this.dataSource.paginator = this.paginator;
      // this.dataSource.filterPredicate = this.filterEntries;
      this.results = this.media;
    });
    this.searchControl.valueChanges.subscribe(value => {
      // this.dataSource.filter = value;
      const query = value.toLowerCase().trim().split(" ").join("") || '';
      this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query) || m.barcode?.toLowerCase().trim().split(" ").join("").includes(query));
    });
  }
  addMedia() {
    this.router.navigateByUrl('/media/create', {
      state: {
        barcode: this.searchbar.nativeElement.value
      }
    }).then();
    // this.router.navigateByUrl('/media/create').then();
  }
  deleteMedia(current_media: MediaView) {
    this.clickedClear = true;
    this.dialogService.open<DialogComponent>(DialogComponent, {
      data: {
        title: "Delete Media?",
        content: "Are you sure you want to permanently delete this media?",
        positive_action: "Confirm",
        negative_action: "Cancel"
      }
    }).subscribe(dialog => {
      if (dialog === 'confirm') {
        this.mediaService.deleteMedia(current_media.id).subscribe({
          next: () => {
            // this.router.navigate([this.back]).then(() => {
            //     this.snackBar.open(`Contact '${this.contact.name}' deleted`, 'Dismiss');
            //   }
            // );
            this.mediaService.getParents().subscribe(media_entries => {
              this.media = media_entries;
              this.results = this.media;
            })
            this.snackBar.open(`Media '${current_media.title}' deleted`, 'Dismiss');
          }, error: (err) => {
            console.log(err);
          }
        });
      }
    })
  }
  view(current_media: MediaView) {
    if (!this.clickedClear) {
      this.router.navigateByUrl(`/media/${current_media.id}`).then();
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
      return 'no_click_media';
    }
    else {
      return 'media';
    }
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
    this.style = false;
    this.searchControl.reset('');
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
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.ctrlKey) {
      this.router.navigateByUrl('/media/create', {
        state: {
          barcode: this.searchbar.nativeElement.value
        }
      }).then();
    }
  }
  protected readonly Media = MediaView;
  protected readonly Lot = Lot;
}
