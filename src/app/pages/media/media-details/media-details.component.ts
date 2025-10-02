import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {ActivatedRoute, Router} from '@angular/router';
import {MediaService} from '@app/services/media.service';
import {MatButton} from '@angular/material/button';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {HttpErrorResponse} from '@angular/common/http';
import {DialogService} from '@devfu/common';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ValidationError} from '@app/models/validation-error.model';
import {MediaView} from '@app/models/media-view.model';
import {Capacitor} from "@capacitor/core";

@Component({
    selector: 'app-media-details',
    templateUrl: './media-details.component.html',
    styleUrls: ['./media-details.component.scss'],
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
export class MediaDetailsComponent  implements OnInit {
    protected readonly MediaView = MediaView;
    #mediaID = 0;
    protected media: MediaView = new MediaView();
    protected emptyValue: string = 'N/A';
    #error: any;
    protected nativeDevice: boolean = false;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.nativeDevice = Capacitor.isNativePlatform();
        this.route.params.subscribe(x => {
            this.#mediaID = +x['id'] || 0;
            if (this.#mediaID) {
                this.mediaService.getMediaDetails(this.#mediaID).subscribe(m => {
                    this.media = m;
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
    getLabelAndValueStyleClass(fieldType: string, type: string): string {
        let styleClass: string = "";
        if (type === 'label') {
            if (fieldType !== 'barcode') {
                styleClass = "label "
            }
            // if (this.nativeDevice) {
            styleClass += fieldType + "-label";
            styleClass += " full-screen-" + fieldType + "-label";
            // }
            // else {
            // }
        }
        else if (type === 'value') {
            // if (this.nativeDevice) {
            styleClass += fieldType + "-value";
            styleClass += " full-screen-" + fieldType + "-value";
            // }
            // else {
            // }
        }
        return styleClass;
    }
    goBackToView() {
        this.router.navigateByUrl('/media').then();
    }
    editMedia() {
        this.router.navigateByUrl(`/media/edit/${this.#mediaID}`).then();
    }
    deleteMedia() {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Media?",
                content: "Are you sure you want to permanently delete this media?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.mediaService.deleteMedia(this.media.id).subscribe({
                    next: () => {
                        this.snackBar.open(`Media '${this.media.title}' deleted`, 'Dismiss');
                        this.router.navigateByUrl('/media').then();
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
        if (this.#mediaID) {
            this.mediaService.getMediaDetails(this.#mediaID).subscribe(m => {
                this.media = m;
            });
        }
        else {
            this.router.navigateByUrl('error/not-found').then();
        }
    }
}
