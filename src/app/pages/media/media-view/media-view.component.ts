import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import {
  IonContent,
  IonHeader
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {MediaService} from '../../../services/media.service';
import {Router} from '@angular/router';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButton, MatFabButton, MatIconButton} from '@angular/material/button';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon, MatIconRegistry} from '@angular/material/icon';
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
import {CapacitorScan, CapacitorScanEnabled} from '../../../helpers/barcode.helper';
import {DomSanitizer} from '@angular/platform-browser';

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
    NgClass,
    MatFabButton
  ]
})
export class MediaViewComponent  implements OnInit {

  media: MediaView[] = [];
  protected capacitorScanEnabled = false;
  public results = [...this.media];
  clickedClear: boolean = false;
  page: number = 0;
  newPage: boolean = false;
  pageHeights: number[] = [];
  searchControl: FormControl<string> = new FormControl<any>('');
  style: boolean = false;
  numberOfMedia: number = 0;
  @ViewChild('searchbar') searchbar!: ElementRef<HTMLInputElement>;
  @ViewChild('viewpoint') viewpoint!: ElementRef<HTMLDivElement>;

  constructor(private snackBar:MatSnackBar, private mediaService: MediaService, protected router: Router, private dialogService: DialogService) {
    const iconRegistry = inject(MatIconRegistry);
    const sanitizer = inject(DomSanitizer);
    iconRegistry.addSvgIcon('barcode_scanner', sanitizer.bypassSecurityTrustResourceUrl('assets/barcode_scanner.svg'));
  }

  ngOnInit() {
    CapacitorScanEnabled().then(r => {
      this.capacitorScanEnabled = r;
    });
    this.mediaService.getParents(this.page, '').subscribe(media_entries => {
      this.media = media_entries;
      this.results = this.media;
    });
    this.mediaService.getCount('').subscribe(count => {
      this.numberOfMedia = count;
    });
    this.searchControl.valueChanges.subscribe(value => {
      // const query = value.toLowerCase().trim().split(" ").join("") || '';
      // this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query) || m.barcode?.toLowerCase().trim().split(" ").join("").includes(query));
      this.page = 0;
      this.newPage = false;
      this.pageHeights = [];
      this.viewpoint.nativeElement.scrollTop = 0;
      const query = value.toLowerCase().trim() || '';
      this.mediaService.getParents(this.page, query).subscribe(media_entries => {
        this.media = media_entries;
        this.results = this.media;
      });
      this.mediaService.getCount(query).subscribe(count => {
        this.numberOfMedia = count;
      })
    });
  }
  addMedia() {
    this.router.navigateByUrl('/media/create', {
      state: {
        barcode: this.searchbar.nativeElement.value
      }
    }).then();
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
            this.mediaService.getParents(this.page, '').subscribe(media_entries => {
              this.media = media_entries;
              this.results = this.media;
            });
            this.mediaService.getCount('').subscribe(count => {
              this.numberOfMedia = count;
            });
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
  viewScroll(event: any) {
    if (this.page > 1 && event.target.scrollTop < 1 && !this.newPage) {
      this.newPage = true;
      this.page--;
      this.pageHeights.pop();
      this.mediaService.getParents(this.page, this.searchControl.value).subscribe(media_entries => {
        if (this.page % 2 == 0) {
          // this.viewpoint.nativeElement.scrollTop = this.pageHeight;
          this.viewpoint.nativeElement.scrollTop = this.pageHeights[this.page-1];
        }
        else {
          this.viewpoint.nativeElement.scrollTop = this.pageHeights[this.page-1]-50;
          // this.viewpoint.nativeElement.scrollTop = this.pageHeight-50;
        }
        this.media = media_entries;
        this.results = this.media;
        this.newPage = false;
      });
    }
    const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
    if (limit < 1 && !this.newPage) {
      this.newPage = true;
      this.page++;
      if (this.page*15 < this.numberOfMedia) {
        if (this.pageHeights.length == 0) {
          this.pageHeights.push(event.target.scrollHeight);
          // this.pageHeight = event.target.scrollHeight;
        }
        else {
          this.pageHeights.push(event.target.scrollHeight-this.pageHeights[this.page-2]);
        }
        this.mediaService.getParents(this.page, this.searchControl.value).subscribe(media_entries => {
          if (this.page > 1) {
            if (this.page % 2 == 0) {
              this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.pageHeights[this.page-2]+50;
            }
            else {
              this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.pageHeights[this.page-2];
            }
          }
          this.media = media_entries;
          this.results = this.media;
          this.newPage = false;
        });
      }
      else {
        this.page--;
        this.newPage = false;
      }
    }
  }
  filterEntries(data: any, filter: string): boolean {
    const query = filter.toLowerCase().trim().split(" ").join("") || '';
    return data.title.toLowerCase().trim().split(" ").join("").includes(query);
  }
  protected async capacitorScan(): Promise<void> {
    const barcodes = await CapacitorScan();
    if (!barcodes?.length) {
      return;
    }
    for (const barcode of barcodes) {
      const data = barcode.displayValue;
      console.log(data);
    }
  }
  ionViewWillEnter() {
    if (this.router.url === '/dashboard') {
      this.router.navigateByUrl('/media').then();
    }
    this.style = false;
    this.page = 0;
    this.newPage = false;
    this.pageHeights = [];
    this.viewpoint.nativeElement.scrollTop = 0;
    this.numberOfMedia = 0;
    this.searchControl.reset('');
    this.searchbar.nativeElement.focus();
    this.mediaService.getParents(this.page, '').subscribe(media_entries => {
      this.media = media_entries;
      this.results = this.media;
    })
    // this.searchControl.valueChanges.subscribe(value => {
    //   const query = value.toLowerCase().trim().split(" ").join("") || '';
    //   this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query) || m.barcode?.toLowerCase().trim().split(" ").join("").includes(query));
    // });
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
