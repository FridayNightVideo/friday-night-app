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
import {Capacitor} from "@capacitor/core";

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
    #lotID = 0;
    protected lot: Lot = new Lot();
    protected emptyValue: string = 'N/A';
    #error: any;
    protected nativeDevice: boolean = false;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private lotService: LotService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.nativeDevice = Capacitor.isNativePlatform();
        this.route.params.subscribe(x => {
            this.#lotID = +x['id'] || 0;
            if (this.#lotID) {
                this.lotService.getLot(this.#lotID).subscribe(l => {
                    this.lot = l;
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then();
            }
        });
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        // if (this.nativeDevice) {
            styleClass += " full-screen";
        // }
        return styleClass;
    }
    getCardStyleCard(): string {
        let styleClass: string = "view-card";
        // if (this.nativeDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    getMatCardContentStyleClass(): string {
        let styleClass: string = "";
        // if (!this.nativeDevice) {
        //     styleClass += "non-full-screen-card-content";
        // }
        return styleClass;
    }
    getLabelAndValueStyleClass(fieldType: string, type: string): string {
        let styleClass: string = "";
        if (type === 'label') {
            styleClass = "label "
            // if (this.nativeDevice) {
                styleClass += "full-screen-" + fieldType + "-label";
            // }
            // else {
            //     styleClass += fieldType + "-label";
            // }
        }
        else if (type === 'value') {
            // if (this.nativeDevice) {
                styleClass += " full-screen-" + fieldType + "-value";
            // }
            // else {
            //     styleClass += fieldType + "-value";
            // }
        }
        return styleClass;
    }
    getButtonStyleClass(buttonType: string): string {
        let styleClass: string = buttonType + "-button";
        // if (this.nativeDevice) {
            if (buttonType === 'delete') {
                styleClass += " full-screen-delete-button";
            }
            else {
                styleClass += " full-screen-button";
            }
        // }
        // else {
        //     if (buttonType === 'delete') {
        //         styleClass += " delete-button-non-full-screen";
        //     }
        //     else {
        //         styleClass += " button";
        //     }
        // }
        return styleClass;
    }
    goBackToView() {
        this.router.navigateByUrl('/lot').then();
    }
    editLot() {
        this.router.navigateByUrl(`/lot/edit/${this.#lotID}`).then();
    }
    deleteLot() {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Lot?",
                content: "Are you sure you want to permanently delete this lot?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.lotService.deleteLot(this.lot.id).subscribe({
                    next: () => {
                        this.snackBar.open(`Lot '${this.lot.title}' deleted`, 'Dismiss');
                        this.router.navigateByUrl('/lot').then();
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
        this.backButton.nativeElement.focus();
        setTimeout(() => {
          this.viewpoint.nativeElement.scrollTop = 0;
        }, 0);
        if (this.#lotID) {
            this.lotService.getLot(this.#lotID).subscribe(l => {
                this.lot = l;
            });
        }
        else {
            this.router.navigateByUrl('error/not-found').then();
        }
    }

  protected readonly Lot = Lot;
}
