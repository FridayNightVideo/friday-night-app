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
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    @ViewChild('name') printerNameField!: ElementRef<HTMLInputElement>;
    @ViewChild('printerCard') printerCard!: ElementRef;

    constructor(private dialogService: DialogService, private snackBar:MatSnackBar, private location: Location) {}

    ngOnInit() {
        this.initFormGroup();
        this.fillPrinterList();
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        styleClass += "  full-view-screen";
        return styleClass;
    }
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
    newPrinterEntry() {
        this.printerEntry = true;
        setTimeout(() => {
            this.printerNameField.nativeElement.focus();
        }, 50);
    }
    resetFormGroup() {
        this.formGroup.reset({
            name: '',
            endpoint: ''
        });
    }
    toggleShowEndpoint(printer: Printer) {
        if (!this.#cardHover) {
            printer.showEndpoints = !printer.showEndpoints;
        }
    }
    back() {
        this.location.back();
    }
    cancel(reload: boolean) {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Cancel Printer Entry",
                content: "Are you sure you would like to cancel this printer entry?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.printerEntry = false;
                this.resetFormGroup();
                if (reload) {
                    location.reload();
                }
            }
        });
    }
    savePrinter(reload: boolean) {
        if (!this.formGroup.valid) {
            return;
        }
        this.printer = Printer.assign(this.formGroup.value);
        this.printer.name = this.printer.name.trim();
        this.printer.endpoint = this.printer.endpoint.trim();
        this.addPrinter(this.printer);
        this.resetFormGroup();
        this.fillPrinterList();
        this.printerEntry = false;
        if (reload) {
            location.reload();
        }
    }
    addPrinter(printer: Printer) {
        let printerAmount = localStorage.getItem('numberOfPrinters');
        if (printerAmount) {
            localStorage.setItem('numberOfPrinters', (Number(localStorage.getItem('numberOfPrinters'))+1).toString());
        }
        else {
            localStorage.setItem('numberOfPrinters', '1');
        }
        localStorage.setItem(<string>'printer'+localStorage.getItem('numberOfPrinters'), printer.name);
        localStorage.setItem(printer.name, printer.endpoint);
        this.printers.push(printer);
        if (localStorage.getItem('numberOfPrinters') === '1') {
            localStorage.setItem('currentPrinter', printer.name);
        }
    }
    deletePrinter(printer: Printer) {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Printer",
                content: "Are you sure you want to delete this printer?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                let successCode = this.printerDeletion(printer);
                if (successCode === 0) {
                    this.snackBar.open(`Printer '${printer.name}' deleted`, 'Dismiss');
                }
                this.fillPrinterList();
            }
        })
    }
    printerDeletion(printer: Printer): number {
        let printerIndex = this.printers.indexOf(printer)+1;
        if (printerIndex > 0) {
            localStorage.removeItem(printer.name);
            localStorage.removeItem('printer'+Number(printerIndex));
            localStorage.setItem('numberOfPrinters', (this.printers.length-1).toString());
            for (let i = printerIndex; i < this.printers.length; i++) {
                let nextPrinter = localStorage.getItem('printer'+(i+1).toString());
                if (nextPrinter) {
                    localStorage.setItem('printer'+i.toString(), nextPrinter);
                    localStorage.removeItem('printer'+(i+1).toString());
                }
            }
            if (localStorage.getItem('currentPrinter') === printer.name) {
                let currentPrinter = localStorage.getItem('printer1');
                if (currentPrinter) {
                    localStorage.setItem('currentPrinter', currentPrinter);
                }
                else {
                    localStorage.removeItem('currentPrinter');
                }
            }
            return 0;
        }
        return 1;
    }
    fillPrinterList() {
        this.printers = [];
        if (!localStorage.getItem('numberOfPrinters')) {
            localStorage.setItem('numberOfPrinters', '0');
        }
        for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
            let currentPrinterName: string | null = localStorage.getItem('printer'+(i+1).toString());
            if (currentPrinterName) {
                let currentPrinterEndpoint: string | null = localStorage.getItem(currentPrinterName);
                if (currentPrinterEndpoint) {
                    let currentPrinter = new Printer(currentPrinterName, currentPrinterEndpoint);
                    this.printers.push(currentPrinter);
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
    clearIsHovered() {
        this.#cardHover = true;
    }
    clearNowNotHovered() {
        this.#cardHover = false;
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.cancel(true);
            } else if (event.ctrlKey) {
                this.savePrinter(true);
            }
        }
    }
    ionViewWillEnter() {
        this.printerEntry = false;
        this.resetFormGroup();
        this.fillPrinterList();
    }
}
