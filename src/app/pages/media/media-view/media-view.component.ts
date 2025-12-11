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
    #safariBrowserOrNativeDevice: boolean = false;
    #screenWidth: number = 0;
    protected stopScroll: boolean = false;
    @ViewChild('toolbar') private toolbar!: NavbarComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private mediaService: MediaService, protected router: Router, private platform: Platform) {}

    // resetting the layout of the media cards based on the width of the window
    @HostListener('window:resize', ['$event'])
    onWindowResize() {
        // checking that device being used is not a mobile device, as don't have to show gallery layout on mobile devices
        if (!this.#nativeDevice) {
            // checking if the interior width of the window has changed
            if (window.innerWidth !== this.#screenWidth) {
                // checking if the window width has crossed the boundary to be changed to a new layout, so the window refreshes, as now the layout on the window will be updated
                if ((window.innerWidth >= 2071 && this.#screenWidth < 2071) || (window.innerWidth < 2071 && this.#screenWidth >= 2071)) {
                    location.reload();
                }
                else if ((window.innerWidth >= 1400 && this.#screenWidth < 1400) || (window.innerWidth < 1400 && this.#screenWidth >= 1400)) {
                    location.reload();
                }
                this.#screenWidth = window.innerWidth; // storing most recent interior window width
            }
        }
    }

    ngOnInit() {
        this.#screenWidth = window.innerWidth;
        this.stopScroll = true; // blocking the user's ability to scroll
        this.#nativeDevice = Capacitor.isNativePlatform(); // checking if device being used is a mobile device, because layout and page size behaves differently on mobile
        this.#safariBrowserOrNativeDevice = this.platform.SAFARI || this.#nativeDevice; // checking if device being used is a mobile device, because virtual scrolling behaves differently on mobile
        if (this.#nativeDevice) {
            if (window.innerHeight < 1150) {
                this.#pageDifference = 15; // setting page size to 15 because it is a mobile device and the height is below a certain threshold (1150px)
            }
        }
        else {
            if (window.innerWidth >= 2071) {
                this.#pageDifference = 90; // setting page size to 90, because the layout has 3 columns
            }
            else if (window.innerWidth >= 1400) {
                this.#pageDifference = 76; // setting page size to 76, because the layout has 2 columns
            }
        }
        this.#viewCreated = false; // flag to prevent duplicate lines running from ionViewWillEnter and ionViewDidEnter compared to ngOnInit
        // getting number of media for this user to be used to calculate virtual scrolling
        this.mediaService.getMediaCount('').subscribe(count => {
            this.#numberOfMediaWithFilter = count;
            this.numberOfMedia = this.#numberOfMediaWithFilter; // setting number of media with filter to number of media variable, because service call was made with empty string
        });
        // getting all media for this page
        this.mediaService.getMediaForView(this.#page, '', this.#pageDifference).subscribe(mediaEntries => {
            this.media = mediaEntries;
            this.stopScroll = false; // enabling scrolling on this page, as loading the media has finished
            this.loading = false; // removing the loading bar, as loading the media has finished
        });
    }

    // styling for the entire screen
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        if (this.media.length === 0 || this.numberOfMedia === 0) {
            styleClass += " error-card-layout";
        }
        styleClass += " full-screen";
        return styleClass;
    }

    // styling for the media cards
    getCardStyleCard(errorCard: boolean) :string {
        let styleClass: string;
        if (!errorCard) {
            styleClass = "media";
        }
        else {
            styleClass = "error-card";
        }
        styleClass += " full-screen-card";
        return styleClass;
    }

    // function for when user scan qr-code of media
    processMediaQRCodeScan(assetTag: string) {
        // getting the media id based on the qr-code
        this.mediaService.getMediaIDFromAssetTag(assetTag).subscribe(mediaID => {
            // checking if media was found
            if (mediaID == 0) {
                if (ERROR_ROUTES[4].path) {
                    this.router.navigateByUrl(ERROR_ROUTES[4].path).then(); // navigate to unauthorised page, HTTP 401 Response, as user scanned qr-code that likely doesn't belong in their collection and hence belongs to someone else, hence they aren't authorized to view the media details
                }
            }
            else {
                this.router.navigateByUrl(`/media/${mediaID}`).then(); // navigate to media's details page, if media was found
            }
        })
    }

    // function called if the value in the search bar changes
    searchbarValueChanges(search: string) {
        // ensuring that no media service calls are made if it is the first searchbar value change, which will just be the empty string, or if there are no media, as the ngOnInit or ionViewDidEnter functions cover the first searchbar value change, and if there are no media, no service calls need to be made, as only an error-card is shown
        if (this.numberOfMedia != 0 && !this.#initialSearchbarEntry) {
            this.loading = true; // showing loading bar, as loading of the media has commenced
            this.stopScroll = true; // blocking the user's ability to scroll, as loading of the media has commenced
            this.#page = 1; // setting the page to 1, as for a new search value, the page resets to the start
            this.#newPage = false;
            this.#lastPage = false;
            const query = search.toLowerCase().trim() || ''; // obtaining filter string
            if (!this.#initialSearchbarEntry || search !== '') {
                // getting number of media with filter for this user to be used to calculate virtual scrolling
                this.mediaService.getMediaCount(query).subscribe(count => {
                    this.#numberOfMediaWithFilter = count;
                });
                // getting all media for this filter for this page
                this.mediaService.getMediaForView(this.#page, query, this.#pageDifference).subscribe(mediaEntries => {
                    this.media = mediaEntries;
                    setTimeout(() => {
                        this.viewpoint.nativeElement.scrollTop = 0; // ensuring user is scrolled to top of page for new search bar value
                        // if device uses a safari browser or is a mobile device, then reset the list of previous page heights that are used for virtual scrolling
                        if (this.#safariBrowserOrNativeDevice) {
                            this.#pageHeights = [];
                        }
                        this.stopScroll = false; // enabling scrolling on this page, as loading the media has finished
                        this.loading = false; // removing the loading bar, as loading the media has finished
                    }, 50);
                });
            } else {
                this.#initialSearchbarEntry = false; // setting variable to false, as now initial searchbar entry has happened
            }
        }
        else {
            this.#initialSearchbarEntry = false; // setting variable to false, as now initial searchbar entry has happened
        }
    }

    // navigating to media details page by clicking on lot card
    viewMediaDetails(current_media: MediaView) {
        this.router.navigateByUrl(`/media/${current_media.id}`).then();
    }

    // virtual scrolling function
    viewScroll(event: any) {
        // checking there is a page to scroll up to and if the user has attempted to scroll up to the page above
        if (this.#page > 2 && event.target.scrollTop < 1 && !this.#newPage && !this.loading) {
            this.viewpoint.nativeElement.scrollTop = 0; // scrolling to top of page, as that will set scroll position correctly on chrome browsers, when previous page is displayed
            this.stopScroll = true; // blocking the user's ability to scroll, as loading of the page has commenced
            this.loading = true; // showing loading bar, as loading of the page has commenced
            this.#newPage = true; // flag to block scroll calls being made multiple times before new page has been displayed
            this.#page--; // decrementing the page variable, because the user has moved up to the previous page
            if (this.#safariBrowserOrNativeDevice) {
                this.#pageHeights.pop(); // removing the latest page height because current page will disappear, if the device is using a safari browser, or it is a mobile device
            }
            setTimeout(() => {
                // getting the previous media page
                this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                    // checking if device is using a safari browser, or it is a mobile device, meaning that adjustments will have to be made to the scroll position, as it won't be automatically done by the browser
                    if (this.#safariBrowserOrNativeDevice) {
                        // scroll position adjustments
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
                    this.media = entries; // setting new media for page
                    this.#lastPage = false; // setting last page variable to false, as this page is not the last page of media for this user
                    this.#newPage = false; // unblocking scroll calls as new page has been displayed
                    this.loading = false; // removing the loading bar, as loading the page has finished
                    this.stopScroll = false; // enabling scrolling on this page, as loading the page has finished
                });
            }, 100);
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight; // variable to calculate how far off the bottom of the current page, the user's scroll position is
        // checking if the user has reached the bottom of the current page and that the current page is not the last page of media for this user
        if (limit < 1 && !this.#newPage && !this.loading && this.#page*this.#pageDifference < this.#numberOfMediaWithFilter && !this.#lastPage) {
            this.viewpoint.nativeElement.scrollTop = event.target.scrollHeight; // scrolling to bottom of page, as that will set scroll position correctly on chrome browsers, when next page is displayed
            this.stopScroll = true; // blocking the user's ability to scroll, as loading of the page has commenced
            this.loading = true; // showing loading bar, as loading of the page has commenced
            this.#newPage = true; // flag to block scroll calls being made multiple times before next page has been displayed
            // checking if the next page is the last page of media for this user
            if (((this.#page+1)*this.#pageDifference <= this.#numberOfMediaWithFilter) || (this.#page === 1)) {
                this.#page++; // incrementing the page variable, because the user has moved down to the next page
                // if device is using a safari browser, or it is a mobile device, page heights of all pages need to be stored to be used to calculate scroll position during virtual scrolling
                if (this.#safariBrowserOrNativeDevice) {
                    if (this.#pageHeights.length === 0) {
                        this.#pageHeights.push(event.target.scrollHeight); // if no page heights have been stored yet, store height of first page of media
                    }
                    else {
                        this.#pageHeights.push(event.target.scrollHeight - this.#pageHeights[this.#page-3]); // calculate and store height of 2nd half of current media page
                    }
                }
                setTimeout(() => {
                    // getting the next media page
                    this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        // checking if device is using a safari browser, or it is a mobile device and the page is now above page 2, meaning that adjustments will have to be made to the scroll position, as it won't be automatically done by the browser
                        if (this.#page > 2 && this.#safariBrowserOrNativeDevice) {
                            // scroll position adjustments
                            if (this.#page % 2 === 0) {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3];
                            }
                            else {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3]+50;
                            }
                        }
                        this.media = entries; // setting new media for page
                        this.#newPage = false; // unblocking scroll calls as new page has been displayed
                        this.loading = false; // removing the loading bar, as loading the page has finished
                        this.stopScroll = false; // enabling scrolling on this page, as loading the page has finished
                    });
                }, 100);
            }
            else {
                setTimeout(() => {
                    // getting the last media page
                    this.mediaService.getLastMediaViewPage(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        this.media = entries; // setting new media for page
                        this.#lastPage = true; // setting last page variable to true, as this page is the last page of media for this user
                        this.#newPage = false; // unblocking scroll calls as new page has been displayed
                        this.loading = false; // removing the loading bar, as loading the page has finished
                        this.stopScroll = false; // enabling scrolling on this page, as loading the page has finished
                    });
                }, 100);
            }
        }
    }
    ionViewWillEnter() {
        // resetting default values of variables
        this.#initialSearchbarEntry = true;
        // preventing the running of duplicate lines, if they have already been run in ngOnInit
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
        this.viewpoint.nativeElement.scrollTop = 0; // ensuring user is scrolled to top of page upon entry
        // if device uses a safari browser or is a mobile device, then reset the list of previous page heights that are used for virtual scrolling
        if (this.#safariBrowserOrNativeDevice) {
            this.#pageHeights = [];
        }
        this.toolbar.resetSearchbar(); // reset the value in the search bar
    }
    ionViewDidEnter() {
        this.toolbar.focusSearchbar(); // focus the search bar
        // preventing the running of duplicate lines, if they have already been run in ngOnInit
        if (this.#viewCreated) {
            // getting number of media for this user to be used to calculate virtual scrolling
            this.mediaService.getMediaCount('').subscribe(count => {
                this.#numberOfMediaWithFilter = count;
                this.numberOfMedia = this.#numberOfMediaWithFilter; // setting number of media with filter to number of media variable, because service call was made with empty string
            });
            // getting all media for this page
            this.mediaService.getMediaForView(this.#page, '', this.#pageDifference).subscribe(mediaEntries => {
                this.media = mediaEntries;
                this.stopScroll = false; // enabling scrolling on this page, as loading the media has finished
                this.loading = false; // removing the loading bar, as loading the media has finished
            });
        }
        else {
            this.#viewCreated = true; // ensuring media count and media page service calls get made, if ngOnInit isn't called next time page is entered
        }
    }
    ionViewWillLeave() {
        this.#viewCreated = true; // ensuring media count and media page service calls get made, if ngOnInit isn't called next time page is entered
    }

    protected readonly window = window;
}
