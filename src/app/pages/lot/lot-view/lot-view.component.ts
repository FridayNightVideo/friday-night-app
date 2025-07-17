import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {Lot} from '@app/models/lot.model';
import {LotService} from '@app/services/lot.service';
import {MatFabButton, MatIconButton, MatMiniFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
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
        MatCard,
        MatCardTitle,
        MatCardSubtitle,
        MatCardHeader,
        MatCardContent,
        MatFabButton,
        MatMiniFabButton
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
    protected searchControl: FormControl<string> = new FormControl<any>('');
    #cardHover: boolean = false;
    #numberOfLots: number = 0;
    @ViewChild('searchbar') private searchbar!: ElementRef<HTMLInputElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private snackBar:MatSnackBar, private lotService: LotService, protected router: Router, private dialogService: DialogService,
                protected auth: AuthenticationService) {}
    ngOnInit() {
        this.lotService.getLotsForView(this.#page, '').subscribe(lotEntries => {
            this.lots = lotEntries;
        });
        this.lotService.getLotCount('').subscribe(count => {
            this.#numberOfLots = count;
        });
        this.searchControl.valueChanges.subscribe(search => {
            this.#page = 1;
            this.#newPage = false;
            this.#pageHeights = [];
            this.viewpoint.nativeElement.scrollTop = 0;
            const query = search.toLowerCase().trim() || '';
            this.lotService.getLotsForView(this.#page, query).subscribe(lotEntries => {
                this.lots = lotEntries;
            });
            this.lotService.getLotCount(query).subscribe(count => {
                this.#numberOfLots = count;
            });
        });
    }
    addLot() {
        this.router.navigateByUrl('/lot/create', {
            state: {
                title: this.searchbar.nativeElement.value
            }
        }).then();
    }
    ionViewWillEnter() {
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        this.#numberOfLots = 0;
        this.#cardHover = false;
        this.searchControl.reset('');
        this.searchbar.nativeElement.focus();
        this.lotService.getLotsForView(this.#page, '').subscribe(lotEntries => {
            this.lots = lotEntries;
        });
    }
    deleteLot(current_lot: Lot) {
        this.#clickedClear = true;
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Lot?",
                content: "Are you sure you want to permanently delete this lot?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.lotService.deleteLot(current_lot.id).subscribe({
                    next: () => {
                        this.lotService.getLotsForView(this.#page, '').subscribe(lotEntries => {
                            this.lots = lotEntries;
                        });
                        this.lotService.getLotCount('').subscribe(count => {
                            this.#numberOfLots = count;
                        });
                        this.snackBar.open(`Lot '${current_lot.title}' deleted`, 'Dismiss');
                    }, error: (err) => {
                        console.log(err);
                    }
                });
            }
        })
    }
    viewLotDetails(currentLot: Lot) {
        if (!this.#clickedClear) {
            this.router.navigateByUrl(`/lot/${currentLot.id}`).then();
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
            return 'no-click-lot';
        }
        else {
            return 'lot';
        }
    }
    logout() {
        this.auth.logout();
        this.router.navigateByUrl('/login').then();
    }
    navigateToLibrary() {
        this.router.navigateByUrl('/media').then();
    }
    refresh() {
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
        if (this.#page > 1 && event.target.scrollTop < 1 && !this.#newPage) {
            this.#newPage = true;
            this.#page--;
            this.#pageHeights.pop();
            this.lotService.getLotsForView(this.#page, this.searchControl.value).subscribe(entries => {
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
            if (this.#page*15 < this.#numberOfLots) {
                if (this.#pageHeights.length == 0) {
                    this.#pageHeights.push(event.target.scrollHeight);
                }
                else {
                    this.#pageHeights.push(event.target.scrollHeight-this.#pageHeights[this.#page-2]);
                }
                this.lotService.getLotsForView(this.#page, this.searchControl.value).subscribe(entries => {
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
