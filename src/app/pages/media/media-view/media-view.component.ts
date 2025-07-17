import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MediaService} from '@app/services/media.service';
import {Router} from '@angular/router';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButton, MatFabButton, MatIconButton} from '@angular/material/button';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon, MatIconRegistry} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {MatCard, MatCardAvatar, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {DialogService} from '@devfu/common';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MediaView} from '@app/models/media-view.model';
import {CapacitorScan, CapacitorScanEnabled} from '@app/helpers/barcode.helper';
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
        ReactiveFormsModule,
        MatCard,
        MatCardHeader,
        MatCardSubtitle,
        MatCardTitle,
        MatCardAvatar,
        MatFabButton
    ]
})
export class MediaViewComponent  implements OnInit {
    protected readonly Media = MediaView;
    protected media: MediaView[] = [];
    protected capacitorScanEnabled: boolean = false;
    #clickedClear: boolean = false;
    #page: number = 1;
    #newPage: boolean = false;
    #pageHeights: number[] = [];
    protected searchControl: FormControl<string> = new FormControl<any>('');
    #cardHover: boolean = false;
    #numberOfMedia: number = 0;
    @ViewChild('searchbar') private searchbar!: ElementRef<HTMLInputElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private snackBar:MatSnackBar, private mediaService: MediaService, protected router: Router,
                private dialogService: DialogService) {
        const iconRegistry = inject(MatIconRegistry);
        const sanitizer = inject(DomSanitizer);
        iconRegistry.addSvgIcon('barcode_scanner', sanitizer.bypassSecurityTrustResourceUrl('assets/barcode_scanner.svg'));
    }

    ngOnInit() {
        CapacitorScanEnabled().then(r => {
            this.capacitorScanEnabled = r;
        });
        this.mediaService.getMediaForView(this.#page, '').subscribe(mediaEntries => {
            this.media = mediaEntries;
        });
        this.mediaService.getMediaCount('').subscribe(count => {
            this.#numberOfMedia = count;
        });
        this.searchControl.valueChanges.subscribe(search => {
            this.#page = 1;
            this.#newPage = false;
            this.#pageHeights = [];
            this.viewpoint.nativeElement.scrollTop = 0;
            const query = search.toLowerCase().trim() || '';
            this.mediaService.getMediaForView(this.#page, query).subscribe(mediaEntries => {
                this.media = mediaEntries;
            });
            this.mediaService.getMediaCount(query).subscribe(count => {
                this.#numberOfMedia = count;
            });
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
        this.#clickedClear = true;
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Media?",
                content: "Are you sure you want to permanently delete this media?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.mediaService.deleteMedia(current_media.id).subscribe({
                    next: () => {
                        this.mediaService.getMediaForView(this.#page, '').subscribe(media_entries => {
                            this.media = media_entries;
                        });
                        this.mediaService.getMediaCount('').subscribe(count => {
                            this.#numberOfMedia = count;
                        });
                        this.snackBar.open(`Media '${current_media.title}' deleted`, 'Dismiss');
                    }, error: (err) => {
                        console.log(err);
                    }
                });
            }
        });
    }
    viewMediaDetails(current_media: MediaView) {
        if (!this.#clickedClear) {
            this.router.navigateByUrl(`/media/${current_media.id}`).then();
        }
        this.#clickedClear = false;
    }
    clearIsHovered() {
        this.#cardHover = true;
    }
    clearNowNotHovered() {
        this.#cardHover = false;
    }
    getCardStyle(): string {
        if (this.#cardHover) {
            return 'no-click-media';
        }
        else {
            return 'media';
        }
    }
    viewScroll(event: any) {
        if (this.#page > 1 && event.target.scrollTop < 1 && !this.#newPage) {
            this.#newPage = true;
            this.#page--;
            this.#pageHeights.pop();
            this.mediaService.getMediaForView(this.#page, this.searchControl.value).subscribe(entries => {
                if (this.#page % 2 == 0) {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1];
                }
                else {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1]-50;
                }
                this.media = entries;
                this.#newPage = false;
            });
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
        if (limit < 1 && !this.#newPage) {
            this.#newPage = true;
            if (this.#page*15 < this.#numberOfMedia) {
                if (this.#pageHeights.length == 0) {
                    this.#pageHeights.push(event.target.scrollHeight);
                }
                else {
                    this.#pageHeights.push(event.target.scrollHeight-this.#pageHeights[this.#page-2]);
                }
                this.mediaService.getMediaForView(this.#page, this.searchControl.value).subscribe(entries => {
                    if (this.#page > 1) {
                        if (this.#page % 2 == 0) {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2]+50;
                        }
                        else {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2];
                        }
                    }
                    this.media = entries;
                    this.#newPage = false;
                });
                this.#page++;
            }
            else {
                this.#newPage = false;
            }
        }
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
        this.#cardHover = false;
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        this.#numberOfMedia = 0;
        this.searchControl.reset('');
        this.searchbar.nativeElement.focus();
        this.mediaService.getMediaForView(this.#page, '').subscribe(mediaEntries => {
            this.media = mediaEntries;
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
}
