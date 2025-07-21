import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {Lot} from '@app/models/lot.model';
import {LotService} from '@app/services/lot.service';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MatProgressBar} from '@angular/material/progress-bar';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';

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
    #clickedClear: boolean = false;
    #page: number = 1;
    #newPage: boolean = false;
    #pageHeights: number[] = [];
    protected loading: boolean = true;
    #numberOfLotsWithFilter: number = 0;
    protected numberOfLots: number = 0;
    @ViewChild('toolbar') private toolbar!: NavbarComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private lotService: LotService, protected router: Router) {}
    ngOnInit() {
        this.lotService.getLotCount('').subscribe(count => {
            this.#numberOfLotsWithFilter = count;
            this.numberOfLots = this.#numberOfLotsWithFilter;
        });
        this.lotService.getLotsForView(this.#page, '').subscribe(lotEntries => {
            this.loading = false;
            this.lots = lotEntries;
        });
    }
    ionViewWillEnter() {
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        this.#numberOfLotsWithFilter = 0;
        this.numberOfLots = 0;
        this.loading = true;
        this.toolbar.resetSearchbar();
        this.toolbar.focusSearchbar();
        this.lotService.getLotCount('').subscribe(count => {
            this.#numberOfLotsWithFilter = count;
            this.numberOfLots = this.#numberOfLotsWithFilter;
        });
        this.lotService.getLotsForView(this.#page, '').subscribe(lotEntries => {
            this.lots = lotEntries;
            this.loading = false;
        });
    }
    searchbarValueChanges(search: string) {
        this.loading = true;
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        const query = search.toLowerCase().trim() || '';
        this.lotService.getLotCount(query).subscribe(count => {
            this.#numberOfLotsWithFilter = count;
        });
        this.lotService.getLotsForView(this.#page, query).subscribe(lotEntries => {
            this.lots = lotEntries;
            this.loading = false;
        });
    }
    viewLotDetails(currentLot: Lot) {
        if (!this.#clickedClear) {
            this.router.navigateByUrl(`/lot/${currentLot.id}`).then();
        }
        this.#clickedClear = false;
    }
    viewScroll(event: any) {
        if (this.#page > 1 && event.target.scrollTop < 1 && !this.#newPage) {
            this.#newPage = true;
            this.#page--;
            this.#pageHeights.pop();
            this.lotService.getLotsForView(this.#page, this.toolbar.getSearchbarValue()).subscribe(entries => {
                if (this.#page % 2 == 0) {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1];
                }
                else {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1]-50;
                }
                this.lots = entries;
                this.#newPage = false;
            });
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
        if (limit < 1 && !this.#newPage) {
            this.#newPage = true;
            if (this.#page*15 < this.#numberOfLotsWithFilter) {
                if (this.#pageHeights.length == 0) {
                    this.#pageHeights.push(event.target.scrollHeight);
                }
                else {
                    this.#pageHeights.push(event.target.scrollHeight-this.#pageHeights[this.#page-2]);
                }
                this.lotService.getLotsForView(this.#page, this.toolbar.getSearchbarValue()).subscribe(entries => {
                    if (this.#page > 1) {
                        if (this.#page % 2 == 0) {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2]+50;
                        }
                        else {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2];
                        }
                    }
                    this.lots = entries;
                    this.#newPage = false;
                });
                this.#page++;
            }
            else {
                this.#newPage = false;
            }
        }
    }
}
