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
import {Capacitor} from "@capacitor/core";
import {MatIcon} from "@angular/material/icon";
import {PrinterDialogComponent} from "@app/widgets/printer-dialog/printer-dialog.component";
import {PrintingService} from "@app/services/printing.service";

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
    protected nativeDevice: boolean = false;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar, private printingService: PrintingService) {}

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
    managePrinters() {
        this.router.navigateByUrl('/media/printers').then();
    }
    viewQRCode() {
        this.mediaService.getMediaQRCode(this.#mediaID).subscribe(qr_code_url => {
            const imageURL = 'data:image/png;base64,' + qr_code_url;
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Media QR-Code",
                    image: imageURL,
                    positive_action: "Print",
                    negative_action: "Download"
                }
            }).subscribe(dialogRef => {
                if (dialogRef === 'cancel') {
                    const qrCodeLink = document.createElement('a');
                    this.mediaService.getMediaAssetTag(this.#mediaID).subscribe(tag => {
                        let fileName = this.media.title;
                        fileName = fileName + ' (' + tag + ')';
                        fileName = fileName + ' QR-Code.png';
                        qrCodeLink.href = imageURL;
                        qrCodeLink.download = fileName;
                        qrCodeLink.click();
                    });
                }
                else if (dialogRef === 'confirm') {
                    let handleResult = {
                        error: (e: HttpErrorResponse) => console.log(e.message)
                    };
                    let dialogServiceTitle: string = "Select Printer Service API Endpoint";
                    let endpoints: string[] = [];
                    let currentPrinterServiceAPIEndpoint: string | null = '';
                    let negativeButton: string = "New";
                    if (localStorage.getItem('numberOfPrinters') === '0' || localStorage.getItem('numberOfPrinters') === null) {
                        dialogServiceTitle = "Enter Printer Service API Endpoint";
                        negativeButton = "Cancel";
                    }
                    else {
                        let printerServiceString: string = 'printerServiceAPIEndpoint';
                        for (let i = 1; localStorage.getItem(printerServiceString+i.toString()) != null; i++) {
                            let printerServiceAPIEndpoint = localStorage.getItem(printerServiceString+i.toString());
                            if (printerServiceAPIEndpoint) {
                                endpoints.push(printerServiceAPIEndpoint);
                            }
                        }
                        currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                    }
                    this.dialogService.open<PrinterDialogComponent>(PrinterDialogComponent, {
                        data: {
                            title: dialogServiceTitle,
                            apiEndpoints: endpoints,
                            currentEndpoint: currentPrinterServiceAPIEndpoint,
                            positive_action: "Print",
                            negative_action: negativeButton
                        }
                    }).subscribe(printerDialogRef => {
                        if (printerDialogRef && printerDialogRef != 'cancel') {
                            if (printerDialogRef === 'new') {
                                this.dialogService.open<PrinterDialogComponent>(PrinterDialogComponent, {
                                    data: {
                                        title: "Enter Printer Service API Endpoint",
                                        apiEndpoints: [],
                                        currentEndpoint: "",
                                        positive_action: "Print",
                                        negative_action: "Cancel"
                                    }
                                }).subscribe(printerDialogRef1 => {
                                    if (printerDialogRef1 && printerDialogRef1 != 'cancel') {
                                        if (endpoints.includes(printerDialogRef1)) {
                                            localStorage.setItem('currentPrinterServiceAPIEndpoint', printerDialogRef1);
                                            let currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                                            if (currentPrinterServiceAPIEndpoint) {
                                                this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult);
                                            }
                                        }
                                        else {
                                            let numberOfPrinters = localStorage.getItem('numberOfPrinters');
                                            if (numberOfPrinters) {
                                                let intNumberOfPrinters = Number(numberOfPrinters) + 1;
                                                localStorage.setItem('numberOfPrinters', intNumberOfPrinters.toString());
                                                localStorage.setItem('currentPrinterServiceAPIEndpoint', printerDialogRef1);
                                                localStorage.setItem('printerServiceAPIEndpoint'+intNumberOfPrinters.toString(), printerDialogRef1);
                                                let currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                                                if (currentPrinterServiceAPIEndpoint) {
                                                    this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult);
                                                }
                                            }
                                        }
                                    }
                                });
                            }
                            else if (printerDialogRef.startsWith('delete')) {
                                let deletePrinterServiceAPIEndpoint = printerDialogRef.slice(7);
                                let printerServiceAPINumber = endpoints.indexOf(deletePrinterServiceAPIEndpoint)+1;
                                localStorage.removeItem('printerServiceAPIEndpoint'+printerServiceAPINumber.toString());
                                localStorage.setItem('numberOfPrinters', (endpoints.length-1).toString());
                                for (let i = printerServiceAPINumber; i < endpoints.length; i++) {
                                    let nextPrinterServiceEndpoint = localStorage.getItem('printerServiceAPIEndpoint'+(i+1).toString());
                                    if (nextPrinterServiceEndpoint) {
                                        localStorage.setItem('printerServiceAPIEndpoint'+i.toString(), nextPrinterServiceEndpoint);
                                        localStorage.removeItem('printerServiceAPIEndpoint'+(i+1).toString());
                                    }
                                }
                                if (localStorage.getItem('currentPrinterServiceAPIEndpoint') === deletePrinterServiceAPIEndpoint) {
                                    let currentPrinterEndpoint = localStorage.getItem('printerServiceAPIEndpoint1');
                                    if (currentPrinterEndpoint) {
                                        localStorage.setItem('currentPrinterServiceAPIEndpoint', currentPrinterEndpoint);
                                    }
                                    else {
                                        localStorage.removeItem('currentPrinterServiceAPIEndpoint');
                                    }
                                }
                            }
                            else {
                                if (endpoints.includes(printerDialogRef)) {
                                    localStorage.setItem('currentPrinterServiceAPIEndpoint', printerDialogRef);
                                    let currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                                    if (currentPrinterServiceAPIEndpoint) {
                                        this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult);
                                    }
                                }
                                else {
                                    let numberOfPrinters = localStorage.getItem('numberOfPrinters');
                                    if (numberOfPrinters) {
                                        let intNumberOfPrinters = Number(numberOfPrinters) + 1;
                                        localStorage.setItem('numberOfPrinters', intNumberOfPrinters.toString());
                                        localStorage.setItem('currentPrinterServiceAPIEndpoint', printerDialogRef);
                                        localStorage.setItem('printerServiceAPIEndpoint'+intNumberOfPrinters.toString(), printerDialogRef);
                                        let currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                                        if (currentPrinterServiceAPIEndpoint) {
                                            this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult);
                                        }
                                    }
                                    else {
                                        localStorage.setItem('numberOfPrinters', '1');
                                        localStorage.setItem('currentPrinterServiceAPIEndpoint', printerDialogRef);
                                        localStorage.setItem('printerServiceAPIEndpoint1', printerDialogRef);
                                        let currentPrinterServiceAPIEndpoint = localStorage.getItem('currentPrinterServiceAPIEndpoint');
                                        if (currentPrinterServiceAPIEndpoint) {
                                            this.printingService.printQRCode(currentPrinterServiceAPIEndpoint, qr_code_url).subscribe(handleResult);
                                        }
                                    }
                                }
                            }
                        }
                    });
                }
            });
        });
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
