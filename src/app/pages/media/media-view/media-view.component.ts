import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MediaService} from '@app/services/media.service';
import {Router} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardAvatar, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MediaView} from '@app/models/media-view.model';
import {MatProgressBar} from '@angular/material/progress-bar';
import {Platform} from '@angular/cdk/platform';
import {Capacitor} from "@capacitor/core";
import {ERROR_ROUTES} from "@devfu/common";

@Component({
    selector: 'app-media-view',
    templateUrl: './media-view.component.html',
    styleUrls: ['./media-view.component.scss'],
    imports: [
        IonContent,
        IonHeader,
        NavbarComponent,
        FormsModule,
        MatIcon,
        ReactiveFormsModule,
        MatCard,
        MatCardHeader,
        MatCardSubtitle,
        MatCardTitle,
        MatCardAvatar,
        MatProgressBar
    ]
})
export class MediaViewComponent  implements OnInit {
    protected readonly MediaView = MediaView;
    protected media: MediaView[] = [];
    #page: number = 1;
    #newPage: boolean = false;
    #pageHeights: number[] = [];
    #lastPage: boolean = false;
    #pageDifference: number = 30;
    #nativeDevice: boolean = false;
    protected loading: boolean = true;
    #numberOfMediaWithFilter: number = 0;
    protected numberOfMedia: number = 0;
    #viewCreated: boolean = true;
    #initialSearchbarEntry: boolean = true;
    #safariBrowser: boolean = false;
    #screenWidth: number = 0;
    protected stopScroll: boolean = false;
    @ViewChild('toolbar') private toolbar!: NavbarComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private mediaService: MediaService, protected router: Router, private platform: Platform) {}

    @HostListener('window:resize', ['$event'])
    onWindowResize() {
        if (!this.#nativeDevice) {
            if (window.innerWidth !== this.#screenWidth) {
                if ((window.innerWidth >= 2071 && this.#screenWidth < 2071) || (window.innerWidth < 2071 && this.#screenWidth >= 2071)) {
                    location.reload();
                    // this.#pageDifference = 90;
                }
                else if ((window.innerWidth >= 1400 && this.#screenWidth < 1400) || (window.innerWidth < 1400 && this.#screenWidth >= 1400)) {
                    location.reload();
                    // this.#pageDifference = 75;
                }
                this.#screenWidth = window.innerWidth;
            }
        }
    }

    ngOnInit() {
        this.#screenWidth = window.innerWidth;
        this.stopScroll = true;
        this.#nativeDevice = Capacitor.isNativePlatform();
        this.#safariBrowser = this.platform.SAFARI || this.#nativeDevice;
        if (this.#nativeDevice) {
            if (window.innerHeight < 1150) {
                this.#pageDifference = 15;
            }
        }
        else {
            if (window.innerWidth >= 2071) {
                this.#pageDifference = 90;
            }
            else if (window.innerWidth >= 1400) {
                this.#pageDifference = 76;
            }
        }
        this.#viewCreated = false;
        this.mediaService.getMediaCount('').subscribe(count => {
            this.#numberOfMediaWithFilter = count;
            this.numberOfMedia = this.#numberOfMediaWithFilter;
        });
        this.mediaService.getMediaForView(this.#page, '', this.#pageDifference).subscribe(mediaEntries => {
            this.media = mediaEntries;
            this.stopScroll = false;
            this.loading = false;
        });
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        if (this.media.length === 0 || this.numberOfMedia === 0) {
            styleClass += " error-card-layout";
        }
        // if (this.#nativeDevice) {
            styleClass += " full-screen";
        // }
        // else {
        //     styleClass += " non-full-screen";
        // }
        return styleClass;
    }
    getCardStyleCard(errorCard: boolean) :string {
        let styleClass: string;
        if (!errorCard) {
            styleClass = "media";
        }
        else {
            styleClass = "error-card";
        }
        // if (this.#nativeDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    getTitleAndSubtitleStyleClass(): string {
        let styleClass: string = "";
        // if (this.#nativeDevice) {
            styleClass = "full-screen-headings";
        // }
        // else {
        //     styleClass = "headings";
        // }
        return styleClass;
    }
    processMediaQRCodeScan(assetTag: string) {
        this.mediaService.getMediaIDFromAssetTag(assetTag).subscribe(mediaID => {
            console.log(mediaID);
            if (mediaID == 0) {
              if (ERROR_ROUTES[4].path) {
                  this.router.navigateByUrl(ERROR_ROUTES[4].path).then();
              }
            }
            else {
                this.router.navigateByUrl(`/media/${mediaID}`).then();
            }
        })
    }
    searchbarValueChanges(search: string) {
        if (this.numberOfMedia != 0 && !this.#initialSearchbarEntry) {
            this.loading = true;
            this.stopScroll = true;
            this.#page = 1;
            this.#newPage = false;
            this.#lastPage = false;
            // this.stopScroll = false;
            const query = search.toLowerCase().trim() || '';
            if (!this.#initialSearchbarEntry || search !== '') {
                this.mediaService.getMediaCount(query).subscribe(count => {
                    this.#numberOfMediaWithFilter = count;
                });
                this.mediaService.getMediaForView(this.#page, query, this.#pageDifference).subscribe(mediaEntries => {
                    this.media = mediaEntries;
                    setTimeout(() => {
                        this.viewpoint.nativeElement.scrollTop = 0;
                        if (this.#safariBrowser) {
                            this.#pageHeights = [];
                        }
                        this.stopScroll = false;
                        this.loading = false;
                    }, 50);
                });
            } else {
                this.#initialSearchbarEntry = false;
            }
        }
        else {
            this.#initialSearchbarEntry = false;
        }
    }
    viewMediaDetails(current_media: MediaView) {
        this.router.navigateByUrl(`/media/${current_media.id}`).then();
    }
    viewScroll(event: any) {
        if (this.#page > 2 && event.target.scrollTop < 1 && !this.#newPage && !this.loading) {
            this.viewpoint.nativeElement.scrollTop = 0;
            this.stopScroll = true;
            this.loading = true;
            this.#newPage = true;
            this.#page--;
            if (this.#safariBrowser) {
                this.#pageHeights.pop();
            }
            setTimeout(() => {
                this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                    if (this.#safariBrowser) {
                        if (this.#page % 2 === 0) {
                            this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-2]-50;
                        }
                        else {
                            this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-2];
                        }
                    }
                    else {
                        this.viewpoint.nativeElement.scrollTop = 1;
                    }
                    this.media = entries;
                    this.#lastPage = false;
                    this.#newPage = false;
                    this.loading = false;
                    this.stopScroll = false;
                });
            }, 100);
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
        if (limit < 1 && !this.#newPage && !this.loading && this.#page*this.#pageDifference < this.#numberOfMediaWithFilter && !this.#lastPage) {
            this.viewpoint.nativeElement.scrollTop = event.target.scrollHeight;
            this.stopScroll = true;
            this.loading = true;
            this.#newPage = true;
            if (((this.#page+1)*this.#pageDifference <= this.#numberOfMediaWithFilter) || (this.#page === 1)) {
                this.#page++;
                if (this.#safariBrowser) {
                    if (this.#pageHeights.length === 0) {
                        this.#pageHeights.push(event.target.scrollHeight);
                    }
                    else {
                        this.#pageHeights.push(event.target.scrollHeight - this.#pageHeights[this.#page-3]);
                    }
                }
                setTimeout(() => {
                    this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        if (this.#page > 2 && this.#safariBrowser) {
                            if (this.#page % 2 === 0) {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3];
                            }
                            else {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3]+50;
                            }
                        }
                        this.media = entries;
                        this.#newPage = false;
                        this.loading = false;
                        this.stopScroll = false;
                    });
                }, 100);
            }
            else {
                setTimeout(() => {
                    this.mediaService.getLastMediaViewPage(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        this.media = entries;
                        this.#lastPage = true;
                        this.#newPage = false;
                        this.loading = false;
                        this.stopScroll = false;
                    });
                }, 100);
            }
        }
    }
    ionViewWillEnter() {
        this.#initialSearchbarEntry = true;
        if (this.#viewCreated) {
            this.stopScroll = true;
            this.loading = true;
            this.media = [];
            this.#numberOfMediaWithFilter = 0;
            this.numberOfMedia = 0;
            if (!this.#nativeDevice) {
                if (window.innerWidth >= 2071) {
                    this.#pageDifference = 90;
                }
                else if (window.innerWidth >= 1400) {
                    this.#pageDifference = 76;
                }
            }
        }
        this.stopScroll = false;
        this.#page = 1;
        this.#newPage = false;
        this.#lastPage = false;
        this.viewpoint.nativeElement.scrollTop = 0;
        if (this.#safariBrowser) {
            this.#pageHeights = [];
        }
        this.toolbar.resetSearchbar();
    }
    ionViewDidEnter() {
        this.toolbar.focusSearchbar();
        if (this.#viewCreated) {
            this.mediaService.getMediaCount('').subscribe(count => {
                this.#numberOfMediaWithFilter = count;
                this.numberOfMedia = this.#numberOfMediaWithFilter;
            });
            this.mediaService.getMediaForView(this.#page, '', this.#pageDifference).subscribe(mediaEntries => {
                this.media = mediaEntries;
                this.stopScroll = false;
                this.loading = false;
            });
        }
        else {
            this.#viewCreated = true;
        }
    }
    ionViewWillLeave() {
        this.#viewCreated = true;
    }

  protected readonly window = window;
}
