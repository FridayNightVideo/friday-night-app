import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {ActivatedRoute, Router} from '@angular/router';
import {MediaService} from '@app/services/media.service';
import {MatButton, MatFabButton} from '@angular/material/button';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {HttpErrorResponse} from '@angular/common/http';
import {DialogService} from '@devfu/common';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ValidationError} from '@app/models/validation-error.model';
import {MediaView} from '@app/models/media-view.model';
import {MatIcon} from "@angular/material/icon";
import {PrinterDialogComponent} from "@app/widgets/printer-dialog/printer-dialog.component";
import {PrintingService} from "@app/services/printing.service";
import {Printer} from '@app/models/printer.model';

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
        MatButton,
        MatFabButton,
        MatIcon
    ]
})
export class MediaDetailsComponent  implements OnInit {
    protected readonly MediaView = MediaView;
    #mediaID = 0;
    protected media: MediaView = new MediaView();
    protected emptyValue: string = 'N/A';
    #error: any;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar, private printingService: PrintingService) {}

    ngOnInit() {
        this.route.params.subscribe(x => {
            this.#mediaID = +x['id'] || 0; // setting the media id from the route params
            if (this.#mediaID) {
                // getting and setting the media for this page
                this.mediaService.getMediaDetails(this.#mediaID).subscribe(m => {
                    this.media = m;
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if media id is not found from route params
            }
        });
    }

    // styling for the labels and values for each property of media
    getLabelAndValueStyleClass(fieldType: string, type: string): string {
        let styleClass: string = "";
        if (type === 'label') {
            if (fieldType !== 'barcode') {
                styleClass = "label "
            }
            styleClass += fieldType + "-label full-screen-" + fieldType + "-label";
        }
        else if (type === 'value') {
            styleClass += fieldType + "-value full-screen-" + fieldType + "-value";
        }
        return styleClass;
    }
    goBackToView() {
        this.router.navigateByUrl('/media').then(); // go back to media view page
    }
    editMedia() {
        this.router.navigateByUrl(`/media/edit/${this.#mediaID}`).then(); // navigate to page to edit this media
    }
    managePrinters() {
        this.router.navigateByUrl('/media/printers').then(); // navigate to page to edit printers
    }

    // function to view, download or print qr-code for this media
    viewQRCode() {
        // get base64 string representing image of qr-code for this media
        this.mediaService.getMediaQRCode(this.#mediaID).subscribe(qr_code_url => {
            const imageURL = 'data:image/png;base64,' + qr_code_url; // data url to be used for src attribute in dialog component to display image from base64 string
            let positiveActionLabel: string = (localStorage.getItem('numberOfPrinters') === '0' || localStorage.getItem('numberOfPrinters') === null) ? 'Add Printer' : 'Print'; // button label on dialog
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Media QR-Code",
                    image: imageURL,
                    positive_action: positiveActionLabel,
                    negative_action: "Download"
                }
            }).subscribe(dialogRef => {
                // checking if user clicked the download button
                if (dialogRef === 'cancel') {
                    const qrCodeLink = document.createElement('a'); // creating hyperlink HTML element to be used to download qr-code image
                    this.mediaService.getMediaAssetTag(this.#mediaID).subscribe(tag => {
                        // creating filename of qr-code image that will be downloaded
                        let fileName = this.media.title;
                        fileName = fileName + ' (' + tag + ')';
                        fileName = fileName + ' QR-Code.png';
                        // setting the hyperlink to the image data url and the download as the filename
                        qrCodeLink.href = imageURL;
                        qrCodeLink.download = fileName;
                        qrCodeLink.click(); // downloading the qr-code image
                    });
                }
                // checking if user clicked the print button
                else if (dialogRef === 'confirm') {
                    // checking if any printers have been added to app
                    if (positiveActionLabel === 'Print') {
                        // setting error handler for printing qr-code
                        let handleResult = {
                            error: (e: HttpErrorResponse) => console.log(e.message)
                        };
                        let printers: Printer[] = []; // initialising list of printers
                        // filling printer list with all stored printers
                        for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
                            let currentPrinterName: string | null = localStorage.getItem('printer'+(i+1).toString());
                            if (currentPrinterName) {
                                let currentPrinterEndpoint: string | null = localStorage.getItem(currentPrinterName);
                                if (currentPrinterEndpoint) {
                                    let currentPrinter = new Printer(currentPrinterName, currentPrinterEndpoint);
                                    printers.push(currentPrinter);
                                }
                                else {
                                    break;
                                }
                            }
                            else {
                                break;
                            }
                        }
                        let currentPrinter: string | null = localStorage.getItem('currentPrinter'); // printer to be stored as default in printer dialog
                        this.dialogService.open<PrinterDialogComponent>(PrinterDialogComponent, {
                            data: {
                                title: "Printer Selection",
                                printers: printers,
                                currentPrinter: currentPrinter,
                                positive_action: "Print",
                                negative_action: "Cancel"
                            }
                        }).subscribe(printerDialogRef => {
                            // checking if printer has been selected in dialog
                            if (printerDialogRef && printerDialogRef != 'cancel') {
                                localStorage.setItem('currentPrinter', printerDialogRef); // setting the current printer to the printer most recently selected
                                let currentPrinterServiceAPIEndpoint: string | null = localStorage.getItem(printerDialogRef); // getting the API endpoint of the printer selected
                                if (currentPrinterServiceAPIEndpoint) {
                                    this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult); // printing qr-code
                                }
                            }
                        });
                    }
                    else {
                        this.managePrinters(); // navigate to printer management page, where user can add a printer, as no printers have been added yet
                    }
                }
            });
        });
    }
    deleteMedia() {
        // open delete dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Media?",
                content: "Are you sure you want to permanently delete this media?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            // checking if 'yes' was clicked on dialog
            if (dialogRef === 'confirm') {
                // delete media
                this.mediaService.deleteMedia(this.media.id).subscribe({
                    next: () => {
                        this.snackBar.open(`Media '${this.media.title}' deleted`, 'Dismiss'); // display snack bar with media title of deletion
                        this.router.navigateByUrl('/media').then(); // navigate back to media view page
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
        if (this.#mediaID) {
            // getting and setting the media for this page
            this.mediaService.getMediaDetails(this.#mediaID).subscribe(m => {
                this.media = m;
            });
        }
        else {
            this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if media id is not found from route params
        }
    }
}
