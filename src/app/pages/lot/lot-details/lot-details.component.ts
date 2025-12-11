import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {DialogService} from '@devfu/common';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Lot} from '@app/models/lot.model';
import {LotService} from '@app/services/lot.service';
import {HttpErrorResponse} from '@angular/common/http';
import {ValidationError} from '@app/models/validation-error.model';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatButton} from '@angular/material/button';

@Component({
    selector: 'app-lot-details',
    templateUrl: './lot-details.component.html',
    styleUrls: ['./lot-details.component.scss'],
    imports: [
        IonHeader,
        NavbarComponent,
        IonContent,
        MatCard,
        MatCardHeader,
        MatCardContent,
        MatButton
    ]
})
export class LotDetailsComponent  implements OnInit {
    protected readonly Lot = Lot;
    #lotID = 0;
    protected lot: Lot = new Lot();
    protected emptyValue: string = 'N/A';
    #error: any;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private lotService: LotService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.route.params.subscribe(x => {
            this.#lotID = +x['id'] || 0; // setting the lot id from the route params
            if (this.#lotID) {
                // getting and setting the lot for this page
                this.lotService.getLot(this.#lotID).subscribe(l => {
                    this.lot = l;
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if lot id is not found from route params
            }
        });
    }

    // styling for the labels and values for each property of lot
    getLabelAndValueStyleClass(fieldType: string, type: string): string {
        let styleClass: string = "";
        if (type === 'label') {
            styleClass = "label " + "full-screen-" + fieldType + "-label";
        }
        else if (type === 'value') {
            styleClass += " full-screen-" + fieldType + "-value";
        }
        return styleClass;
    }

    // styling for the buttons on the card
    getButtonStyleClass(buttonType: string): string {
        let styleClass: string = buttonType + "-button";
        if (buttonType === 'delete') {
            styleClass += " full-screen-delete-button";
        }
        else {
            styleClass += " full-screen-button";
        }
        return styleClass;
    }
    goBackToView() {
        this.router.navigateByUrl('/lot').then(); // go back to lot view page
    }
    editLot() {
        this.router.navigateByUrl(`/lot/edit/${this.#lotID}`).then(); // navigate to page to edit this lot
    }
    deleteLot() {
        // open delete dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Lot?",
                content: "Are you sure you want to permanently delete this lot?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            // checking if 'yes' was clicked on dialog
            if (dialogRef === 'confirm') {
                // delete lot
                this.lotService.deleteLot(this.lot.id).subscribe({
                    next: () => {
                        this.snackBar.open(`Lot '${this.lot.title}' deleted`, 'Dismiss'); // display snack bar with lot title of deletion
                        this.router.navigateByUrl('/lot').then(); // navigate back to lot view page
                    }, error: (err) => {
                        if (err instanceof HttpErrorResponse) {
                            this.handleError(err);
                        }
                        else {
                            console.log(err);
                        }
                    }
                });
            }
        });
    }
    handleError(error: HttpErrorResponse): void {
        let ve: ValidationError = error.error;
        if (!ve?.message) {
            this.#error = `Error saving data (${error.status})`;
            return;
        }
        this.#error = ve.message;
        let keys = null;
        if (ve.validation_errors) {
            keys = Object.keys(ve.validation_errors);
        }
        if (!keys) return;
        this.#error += '. ' + Object.keys(ve.validation_errors).map(k => `${k}: ${ve.validation_errors[k]}`).join(',');
    }
    ionViewWillEnter() {
        this.backButton.nativeElement.focus(); // upon entry focus the back button for ease of use for users who prefer to use keyboard only
        setTimeout(() => {
          this.viewpoint.nativeElement.scrollTop = 0; // scroll to top of page in case page was navigated out of when user was not at top of page
        }, 0);
        if (this.#lotID) {
            // getting and setting the lot for this page
            this.lotService.getLot(this.#lotID).subscribe(l => {
                this.lot = l;
            });
        }
        else {
            this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if lot id is not found from route params
        }
    }
}
