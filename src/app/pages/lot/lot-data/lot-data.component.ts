import {Component, ElementRef, HostListener, inject, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {requiredField, validCost} from '@app/helpers/validator.helper';
import {Navigation, Router} from '@angular/router';
import {Lot} from '@app/models/lot.model';
import {HttpErrorResponse} from '@angular/common/http';
import {LotService} from '@app/services/lot.service';
import {ValidationError} from '@app/models/validation-error.model';
import {MatInput} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatButton, MatIconButton} from '@angular/material/button';
import {DatePicker} from 'primeng/datepicker';
import {MatDialog} from '@angular/material/dialog';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {DialogService} from '@devfu/common';
import {FloatLabel} from 'primeng/floatlabel';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Capacitor} from "@capacitor/core";
@Component({
    selector: 'app-lot-data',
    templateUrl: './lot-data.component.html',
    styleUrls: ['./lot-data.component.scss'],
    imports: [
        IonContent,
        IonHeader,
        NavbarComponent,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInput,
        MatCard,
        MatCardContent,
        MatCardHeader,
        MatIcon,
        MatIconButton,
        MatButton,
        DatePicker,
        FloatLabel
    ]
})
export class LotDataComponent implements OnInit {
    #lot: Lot = new Lot();
    protected formGroup!: FormGroup;
    #currentDate: Date = new Date();
    #currentNavigation: Navigation | null = null;
    protected readonly minDate: Date = new Date(1500, 0, 1);
    protected readonly maxDate: Date = new Date(this.#currentDate.getFullYear()+1, this.#currentDate.getMonth(), this.#currentDate.getDate());
    protected datepickerStyle: {[p: string]: string} = {};
    protected datepickerPanelStyle: {[p: string]: string} = {};
    #error: any;
    protected nativeDevice: boolean = false;
    protected saving: boolean = false;
    protected fieldErrors: { [field: string]: string } = {};
    @ViewChild('title') private titleInputField!: ElementRef<HTMLInputElement>;
    @ViewChild(DatePicker) private date_picker!: DatePicker;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    readonly dialog: MatDialog = inject(MatDialog);
    constructor(private lotService: LotService, protected router: Router, private dialogService: DialogService,
                private snackBar:MatSnackBar) {}
    ngOnInit() {
        this.nativeDevice = Capacitor.isNativePlatform();
        this.initFormGroup();
        this.#currentNavigation = this.router.getCurrentNavigation();
        if (this.#currentNavigation != null) {
            this.formGroup.get('title')?.reset(this.#currentNavigation.extras.state?.['searchbarInput']);
        }
    }
    @HostListener('window:resize', ['$event'])
    onWindowResize() {
      this.setDatepickerStyle();
    }
    setDatepickerStyle() {
        if (window.innerWidth > 536) {
            this.datepickerStyle = {
                'min-width': '25em',
                'width': '20vw',
                'height': '3.5em',
                'font-size': '1em',
                'padding-left': '0.95em',
                'background-color': 'rgba(255, 255, 255, 0)',
                'border-color': 'rgb(120, 120, 120)'
            };
            this.datepickerPanelStyle = {
                'min-width': '25em',
                'scale': '0.8',
            };
        } else {
            this.datepickerStyle = {
                'min-width': '13.7em',
                'width': '75vw',
                'height': '3.5em',
                'font-size': '1em',
                'padding-left': '0.95em',
                'background-color': 'rgba(255, 255, 255, 0)',
                'border-color': 'rgb(120, 120, 120)'
            };
            // if (this.nativeDevice) {
                this.datepickerStyle['width'] = '88vw';
            // }
            this.datepickerPanelStyle = {
                'min-width': '10em',
                'scale': '0.6'
            }
        }
        if (!this.nativeDevice && this.date_picker.overlayVisible) {
            this.date_picker.hideOverlay();
        }
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        // if (this.nativeDevice) {
            styleClass += " full-screen";
        // }
        return styleClass;
    }
    getCardStyleCard() :string {
        let styleClass: string = "";
        // if (this.nativeDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    getFieldStyleClass(additionalClass?: string): string {
        let styleClass: string = additionalClass ? additionalClass : "";
        // if (this.nativeDevice) {
            styleClass += " full-screen-field";
        // }
        return styleClass;
    }
    getButtonStyleClass(additionalClass: string, optionalClasses?: string): string {
        // return this.nativeDevice ? additionalClass : additionalClass + " " + optionalClasses;
        return additionalClass;
    }
    initFormGroup() {
        let defaultLot = new Lot();
        this.formGroup = new FormGroup<any>({
            title: new FormControl(defaultLot.title, [Validators.required, requiredField()]),
            lot_description: new FormControl(defaultLot.lot_description),
            acquisition_date: new FormControl(defaultLot.acquisition_date),
            cost: new FormControl(defaultLot.cost, [validCost()])
        });
    }
    customCounterFormatter(input: string, maxLength: number) {
        if (input == null) {
            return `${1000} characters remaining`;
        }
        else {
            return `${maxLength - input.length} characters remaining`;
        }
    }
    cancel() {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: 'Cancel Lot',
                content: 'Are you sure you would like to cancel this lot entry?',
                positive_action: 'Yes',
                negative_action: 'No'
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.router.navigateByUrl('/lot').then();
            }
        })
    }
    save() {
        if (!this.validate()) {
            return;
        }
        this.#lot = Lot.assign(this.formGroup.value);
        let handleResult = {
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.lotService.createLot(this.#lot).subscribe(handleResult);
        setTimeout(() => {
            this.snackBar.open(`Lot '${this.#lot.title}' saved`, 'Dismiss');
        }, 200);
    }
    saveAndLeave() {
        this.saving = true;
        this.save();
        this.router.navigateByUrl('/lot').then();
    }
    handleError(error: HttpErrorResponse): void {
        let ve: ValidationError = error.error;
        if (!ve?.message) {
            this.#error = `Error saving data (${error.status})`;
            return;
        }
        this.#error = ve.message;
        let keys = Object.keys(ve.validation_errors);
        if (!keys) return;
        this.#error += '. ' + Object.keys(ve.validation_errors).map(k => `${k}: ${ve.validation_errors[k]}`).join(',');
        for (let k of keys) {
            let fc = this.formGroup.get(k);
            if (!fc) continue;
            fc.setErrors({'invalid': ve.validation_errors[k].join(',')});
            this.fieldErrors[k] = ve.validation_errors[k].join(',');
        }
    }
    saveAndNew() {
        this.saving = true;
        this.save();
        this.clearPage();
        this.saving = false;
    }
    resetForm(){
        this.formGroup.reset({
            title: '', description: '', cost: '', acquisition_date: ''
        });
    }
    validate(): boolean {
        return this.formGroup.valid;
    }
    clearPage() {
        this.resetForm();
        setTimeout(() => {
            this.titleInputField.nativeElement.focus();
        }, 50)
    }
    dateFocus() {
        this.date_picker.placeholder = 'Select Date...';

    }
    dateBlur() {
        this.date_picker.placeholder = '';
    }
    ionViewWillEnter() {
        this.saving = false;
        this.setDatepickerStyle();
        setTimeout(() => {
            this.titleInputField.nativeElement.focus();
            this.viewpoint.nativeElement.scrollTop = 0;
        }, 50);
        if (this.#currentNavigation != null) {
            if (this.#currentNavigation.extras.state?.['searchbarInput'] == null) {
                this.resetForm();
            }
        }
        else {
            this.resetForm();
        }
    }
    ionViewWillLeave() {
        this.#currentNavigation = null;
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey && !this.saving) {
                this.cancel();
            } else if (event.ctrlKey) {
                if (this.validate() && !this.saving) {
                    this.saveAndLeave();
                }
            } else if (event.altKey) {
                if (this.validate() && !this.saving) {
                    this.saveAndNew();
                }
            }
        }
    }
}
