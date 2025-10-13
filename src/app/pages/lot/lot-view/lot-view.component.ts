import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {Lot} from '@app/models/lot.model';
import {LotService} from '@app/services/lot.service';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MatProgressBar} from '@angular/material/progress-bar';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {Platform} from '@angular/cdk/platform';
import {Capacitor} from "@capacitor/core";

@Component({
    selector: 'app-lot-view',
    templateUrl: './lot-view.component.html',
    styleUrls: ['./lot-view.component.scss'],
    imports: [
        IonContent,
        IonHeader,
        ReactiveFormsModule,
        MatIcon,
        MatCard,
        MatCardTitle,
        MatCardSubtitle,
        MatCardHeader,
        MatCardContent,
        MatProgressBar,
        NavbarComponent
    ]
})
export class LotViewComponent  implements OnInit {
    protected readonly Lot = Lot;
    protected readonly screen = screen;
    protected lots: Lot[] = [];
    #page: number = 1;
    #newPage: boolean = false;
    #pageHeights: number[] = [];
    #lastPage: boolean = false;
    #pageDifference: number = 30;
    #nativeDevice: boolean = false;
    protected loading: boolean = true;
    #numberOfLotsWithFilter: number = 0;
    protected numberOfLots: number = 0;
    #viewCreated: boolean = true;
    #initialSearchbarEntry: boolean = true;
    #safariBrowser: boolean = false;
    #screenWidth: number = 0;
    protected stopScroll: boolean = false;
    @ViewChild('toolbar') private toolbar!: NavbarComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private lotService: LotService, protected router: Router, private platform: Platform) {}
    @HostListener('window:resize', ['$event'])
    onWindowResize() {
        if (!this.#nativeDevice) {
            if (window.innerWidth !== this.#screenWidth) {
                if ((window.innerWidth >= 1531 && this.#screenWidth < 1531) || (window.innerWidth < 1531 && this.#screenWidth >= 1531)) {
                    location.reload();
                    // this.#pageDifference = 90;
                }
                else if ((window.innerWidth >= 1040 && this.#screenWidth < 1040) || (window.innerWidth < 1040 && this.#screenWidth >= 1040)) {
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
            if (window.innerWidth >= 1531) {
                this.#pageDifference = 90;
            }
            else if (window.innerWidth >= 1040) {
                this.#pageDifference = 76;
            }
        }
        this.#viewCreated = false;
        this.lotService.getLotCount('').subscribe(count => {
            this.#numberOfLotsWithFilter = count;
            this.numberOfLots = this.#numberOfLotsWithFilter;
        });
        this.lotService.getLotsForView(this.#page, '', this.#pageDifference).subscribe(lotEntries => {
            this.lots = lotEntries;
            this.stopScroll = false;
            this.loading = false;
        });
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        if (this.lots.length === 0 || this.numberOfLots === 0) {
            styleClass += " error-card-layout";
        }
        // if (this.#nativeDevice) {
            styleClass += " full-screen";
        // }
        return styleClass;
    }
    getCardStyleCard(errorCard: boolean) :string {
        let styleClass: string;
        if (!errorCard) {
            styleClass = "lot";
        }
        else {
            styleClass = "error-card";
        }
        // if (this.#nativeDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    ionViewWillEnter() {
        this.#initialSearchbarEntry = true;
        if (this.#viewCreated) {
            this.stopScroll = true;
            this.loading = true;
            this.#numberOfLotsWithFilter = 0;
            this.numberOfLots = 0;
            this.lots = [];
            if (!this.#nativeDevice) {
                if (window.innerWidth >= 1531) {
                    this.#pageDifference = 90;
                }
                else if (window.innerWidth >= 1040) {
                    this.#pageDifference = 76;
                }
            }
        }
        // this.stopScroll = false;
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
            this.lotService.getLotCount('').subscribe(count => {
                this.#numberOfLotsWithFilter = count;
                this.numberOfLots = this.#numberOfLotsWithFilter;
            });
            this.lotService.getLotsForView(this.#page, '', this.#pageDifference).subscribe(lotEntries => {
                this.lots = lotEntries;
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
    searchbarValueChanges(search: string) {
        if (this.numberOfLots != 0 && !this.#initialSearchbarEntry) {
            this.loading = true;
            this.stopScroll = true;
            this.#page = 1;
            this.#newPage = false;
            this.#lastPage = false;
            // this.stopScroll = false;
            const query = search.toLowerCase().trim() || '';
            if (!this.#initialSearchbarEntry || search !== '') {
                this.lotService.getLotCount(query).subscribe(count => {
                    this.#numberOfLotsWithFilter = count;
                });
                this.lotService.getLotsForView(this.#page, query, this.#pageDifference).subscribe(lotEntries => {
                    this.lots = lotEntries;
                    setTimeout(() => {
                        this.viewpoint.nativeElement.scrollTop = 0;
                        if (this.#safariBrowser) {
                            this.#pageHeights = [];
                        }
                        this.stopScroll = false;
                        this.loading = false;
                    }, 50);
                });
            }
            else {
                this.#initialSearchbarEntry = false;
            }
        }
        else {
            this.#initialSearchbarEntry = false;
        }
    }
    viewLotDetails(currentLot: Lot) {
        this.router.navigateByUrl(`/lot/${currentLot.id}`).then();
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
                this.lotService.getLotsForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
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
                    this.lots = entries;
                    this.#lastPage = false;
                    this.#newPage = false;
                    this.loading = false;
                    this.stopScroll = false;
                });
            }, 100);
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
        if (limit < 1 && !this.#newPage && !this.loading && this.#page*this.#pageDifference < this.#numberOfLotsWithFilter && !this.#lastPage) {
            this.viewpoint.nativeElement.scrollTop = event.target.scrollHeight;
            this.stopScroll = true;
            this.loading = true;
            this.#newPage = true;
            if (((this.#page+1)*this.#pageDifference <= this.#numberOfLotsWithFilter) || (this.#page === 1)) {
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
                    this.lotService.getLotsForView(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        if (this.#page > 2 && this.#safariBrowser) {
                            if (this.#page % 2 === 0) {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3];
                            }
                            else {
                                this.viewpoint.nativeElement.scrollTop = event.target.scrollTop - this.#pageHeights[this.#page-3]+50;
                            }
                        }
                        this.lots = entries;
                        this.#newPage = false;
                        this.loading = false;
                        this.stopScroll = false;
                    });
                }, 100);
            }
            else {
                setTimeout(() => {
                    this.lotService.getLastLotViewPage(this.#page, this.toolbar.getSearchbarValue(), this.#pageDifference).subscribe(entries => {
                        this.lots = entries;
                        this.#lastPage = true;
                        this.#newPage = false;
                        this.loading = false;
                        this.stopScroll = false;
                    });
                }, 100);
            }
        }
    }

  protected readonly window = window;
}
