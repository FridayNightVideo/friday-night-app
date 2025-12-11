import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {
    MatCard, MatCardAvatar,
    MatCardContent,
    MatCardHeader, MatCardSubtitle,
    MatCardTitle
} from '@angular/material/card';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButton, MatFabButton, MatIconButton} from '@angular/material/button';
import {MatFormField, MatSuffix, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {DialogService} from '@devfu/common';
import {MatSnackBar} from '@angular/material/snack-bar';
import {validPrinter} from '@app/helpers/validator.helper';
import {Printer} from '@app/models/printer.model';
import {Location} from '@angular/common';

@Component({
    selector: 'app-printer-management',
    templateUrl: './printer-management.component.html',
    styleUrls: ['./printer-management.component.scss'],
    imports: [
        IonHeader,
        NavbarComponent,
        IonContent,
        MatCard,
        MatCardContent,
        MatCardHeader,
        ReactiveFormsModule,
        MatFabButton,
        MatCardTitle,
        MatFormField,
        MatIcon,
        MatIconButton,
        MatInput,
        MatSuffix,
        MatButton,
        MatLabel,
        MatCardAvatar,
        MatCardSubtitle,
    ]
})
export class PrinterManagementComponent  implements OnInit {
    protected printer: Printer = new Printer();
    #cardHover: boolean = false;
    protected formGroup!: FormGroup;
    protected printerEntry: boolean = false;
    protected printers: Printer[] = [];
    @ViewChild('name') printerNameField!: ElementRef<HTMLInputElement>;
    @ViewChild('printerCard') printerCard!: ElementRef;

    constructor(private dialogService: DialogService, private snackBar:MatSnackBar, private location: Location) {}

    ngOnInit() {
        this.initFormGroup();
        this.fillPrinterList(); // fill list of all stored printers in app
    }

    // styling for printer management screen card
    getCardStyleClass() :string {
        let styleClass: string;
        if (this.printerEntry) {
            styleClass = "printer-entry-card";
        }
        else {
            styleClass = "view-and-edit-card";
        }
        styleClass += " full-screen-card";
        return styleClass;
    }

    // styling for the printer cards
    getPrinterCardStyleClass(): string {
        let styleClass: string = "printer-card";
        if (this.#cardHover) {
            styleClass += " no-click-media"
        }
        else {
            styleClass += " media";
        }
        return styleClass;
    }
    initFormGroup() {
        this.formGroup = new FormGroup<any>({
            name: new FormControl('', [Validators.required, validPrinter()]),
            endpoint: new FormControl('', [Validators.required])
        });
    }

    // function to view form to add a new printer to the app
    newPrinterEntry() {
        this.printerEntry = true; // setting boolean flag to true to view form to add printer
        setTimeout(() => {
            this.printerNameField.nativeElement.focus(); // focusing the title field, as that is first field user will generally enter
        }, 50);
    }
    resetFormGroup() {
        this.formGroup.reset({
            name: '',
            endpoint: ''
        });
    }

    // function to view api endpoints for each printer
    toggleShowEndpoint(printer: Printer) {
        // checking that user has clicked printer card and not delete button on card
        if (!this.#cardHover) {
            printer.showEndpoints = !printer.showEndpoints; // toggling the endpoint view boolean flag, where if it's true then an endpoint is shown underneath the printer card, however false means that no endpoint is shown
        }
    }
    back() {
        this.location.back(); // navigate back to the previous page that the user was on
    }
    cancel(reload: boolean) {
        // open printer cancel confirmation dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Cancel Printer Entry",
                content: "Are you sure you would like to cancel this printer entry?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.printerEntry = false; // make the form disappear and now show the printer cards, representing all the printer saved in the app by the user
                this.resetFormGroup(); // reset form, so that it is a new form, if the user choose to once again, enter a new printer
                // checking if reload of page is needed, as if they used keyboard shortcut to cancel printer entry, the page has to be reloaded to create a new form
                if (reload) {
                    location.reload(); // reloading page
                }
            }
        });
    }
    savePrinter(reload: boolean) {
        // if form doesn't validate, then don't save
        if (!this.formGroup.valid) {
            return;
        }
        this.printer = Printer.assign(this.formGroup.value); // saves form as printer object
        // removing trailing and leading whitespace for title and endpoint, as that is how they are stored in localStorage
        this.printer.name = this.printer.name.trim();
        this.printer.endpoint = this.printer.endpoint.trim();
        this.addPrinter(this.printer); // adding printer to localStorage
        this.resetFormGroup(); // reset form, so that it is a new form, if the user choose to once again, enter a new printer
        this.fillPrinterList(); // refill list of all stored printers in app
        this.printerEntry = false; // make the form disappear and now show the printer cards, representing all the printer saved in the app by the user
        // checking if reload of page is needed, as if they used keyboard shortcut to save printer entry, the page has to be reloaded to create a new form
        if (reload) {
            location.reload(); // reloading page
        }
    }
    addPrinter(printer: Printer) {
        let printerAmount = localStorage.getItem('numberOfPrinters'); // getting the number of printer saved in localStorage
        if (printerAmount) {
            localStorage.setItem('numberOfPrinters', (Number(localStorage.getItem('numberOfPrinters'))+1).toString()); // incrementing the number of printer by 1, as a printer will now be added to localStorage
        }
        else {
            localStorage.setItem('numberOfPrinters', '1'); // if no number of printers key existed in localStorage, then no printers existed, hence set the number of printer to 1, as a printer will now be added to localStorage
        }
        // set the printer to localStorage, where there will now be 2 more key-value pairs in localStorage, one being the printer's name, with value as the printer's api endpoint and the other being the printer's index (format 'printer<index>'), with value as the printer's name
        // index for printers start at 1 and not 0
        localStorage.setItem(<string>'printer'+localStorage.getItem('numberOfPrinters'), printer.name);
        localStorage.setItem(printer.name, printer.endpoint);
        this.printers.push(printer); // adding printer to list of printers saved in app
        if (localStorage.getItem('numberOfPrinters') === '1') {
            localStorage.setItem('currentPrinter', printer.name); // if there is now only one printer in app, set this printer to the current printer, that will be used as the default for the printer selection dialog
        }
    }
    deletePrinter(printer: Printer) {
        // open delete dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Printer",
                content: "Are you sure you want to delete this printer?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            // checking if 'yes' was clicked on dialog
            if (dialogRef === 'confirm') {
                let successCode = this.printerDeletion(printer); // delete printer
                // checking if deletion was successful
                if (successCode === 0) {
                    this.snackBar.open(`Printer '${printer.name}' deleted`, 'Dismiss'); // display snack bar with printer name of deletion
                }
                this.fillPrinterList(); // refill list of all stored printers in app
            }
        })
    }
    printerDeletion(printer: Printer): number {
        let printerIndex = this.printers.indexOf(printer)+1; // get index of printer
        // checking if valid index of printer
        if (printerIndex > 0) {
            // remove the 2 key-value pairs for this printer
            localStorage.removeItem(printer.name);
            localStorage.removeItem('printer'+Number(printerIndex));
            localStorage.setItem('numberOfPrinters', (this.printers.length-1).toString()); // decrementing the number of printer by 1, as a printer has been deleted from localStorage
            // loop to resort list of printers in localStorage, as a printer may have deleted in the middle of the list
            for (let i = printerIndex; i < this.printers.length; i++) {
                let nextPrinter = localStorage.getItem('printer'+(i+1).toString());
                if (nextPrinter) {
                    localStorage.setItem('printer'+i.toString(), nextPrinter);
                    localStorage.removeItem('printer'+(i+1).toString());
                }
            }
            // if the printer deleted was the default printer, if a printer still exists in localStorage, then set the first printer as the default printer
            if (localStorage.getItem('currentPrinter') === printer.name) {
                let currentPrinter = localStorage.getItem('printer1');
                if (currentPrinter) {
                    localStorage.setItem('currentPrinter', currentPrinter);
                }
                else {
                    localStorage.removeItem('currentPrinter');
                }
            }
            return 0; // printer deletion was successful
        }
        return 1; // printer deletion was unsuccessful
    }

    // fill printer array with all printers saved in localStorage
    fillPrinterList() {
        this.printers = []; // resetting printer array
        if (!localStorage.getItem('numberOfPrinters')) {
            localStorage.setItem('numberOfPrinters', '0'); // setting number of printer key-value pair if not found
        }
        // loop to fill printer array from printers saved in localStorage
        for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
            let currentPrinterName: string | null = localStorage.getItem('printer'+(i+1).toString()); // get printer's name
            if (currentPrinterName) {
                let currentPrinterEndpoint: string | null = localStorage.getItem(currentPrinterName); // get printer's api endpoint
                if (currentPrinterEndpoint) {
                    let currentPrinter = new Printer(currentPrinterName, currentPrinterEndpoint); // create Printer object
                    this.printers.push(currentPrinter); // add printer to list
                }
                else {
                    break;
                }
            }
            else {
                break;
            }
        }
    }

    // functions to ensure printer card isn't recognised as being hovered or clicked if the delete button on the card is being hovered or clicked

    clearIsHovered() {
        this.#cardHover = true;
    }
    clearNowNotHovered() {
        this.#cardHover = false;
    }

    // function to allow keyboard shortcuts when saving or leaving form
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.cancel(true); // ctrl+alt+enter opens cancel dialog
            } else if (event.ctrlKey) {
                this.savePrinter(true); // ctrl+enter simulates clicking the 'save' button
            }
        }
    }
    ionViewWillEnter() {
        this.printerEntry = false; // make the form disappear and now show the printer cards, representing all the printer saved in the app by the user
        this.resetFormGroup(); // reset form, so that it is a new form, if the user choose to once again, enter a new printer
        this.fillPrinterList(); // refill list of all stored printers in app
    }
}
