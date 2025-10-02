import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatHint, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {Lot} from '@app/models/lot.model';
import {DatePicker} from 'primeng/datepicker';
import {FloatLabel} from 'primeng/floatlabel';
import {requiredField, validCost} from '@app/helpers/validator.helper';
import {ActivatedRoute, Router} from '@angular/router';
import {DialogService} from '@devfu/common';
import {LotService} from '@app/services/lot.service';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {HttpErrorResponse} from '@angular/common/http';
import {ValidationError} from '@app/models/validation-error.model';
import moment from 'moment';
import {MatSnackBar} from '@angular/material/snack-bar';
import {Capacitor} from "@capacitor/core";

@Component({
    selector: 'app-lot-edit',
    templateUrl: './lot-edit.component.html',
    styleUrls: ['./lot-edit.component.scss'],
    imports: [
        FormsModule,
        IonContent,
        IonHeader,
        MatButton,
        MatCard,
        MatCardContent,
        MatCardHeader,
        MatError,
        MatFormField,
        MatIcon,
        MatIconButton,
        MatInput,
        MatLabel,
        MatSuffix,
        NavbarComponent,
        ReactiveFormsModule,
        DatePicker,
        FloatLabel,
        MatHint
    ]
})
export class LotEditComponent  implements OnInit {
    #lotID = 0;
    protected lot: Lot = new Lot();
    protected formGroup!: FormGroup;
    #error: any;
    protected fieldErrors: { [field: string]: string } = {};
    #currentDate: Date = new Date();
    protected readonly minDate: Date = new Date(1500, 0, 1);
    protected readonly maxDate: Date = new Date(this.#currentDate.getFullYear()+1, this.#currentDate.getMonth(), this.#currentDate.getDate());
    protected datepickerStyle: {[p: string]: string} = {};
    protected datepickerPanelStyle: {[p: string]: string} = {};
    protected iosDevice: boolean = false;
    @ViewChild('title') private titleInputField!: ElementRef<HTMLInputElement>;
    @ViewChild(DatePicker) private datePicker!: DatePicker;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private lotService: LotService,
                private dialogService: DialogService, private snackBar: MatSnackBar) {}

    ngOnInit() {
        this.iosDevice = Capacitor.isNativePlatform();
        this.initFormGroup();
        this.route.params.subscribe(x => {
            this.#lotID = +x['id'] || 0;
            if (this.#lotID) {
                this.lotService.getLot(this.#lotID).subscribe(l => {
                    if (l.acquisition_date) {
                        l.acquisition_date = moment(l.acquisition_date).toDate();
                    }
                    this.lot = l;
                    this.setFormGroup(this.lot);
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then();
            }
        });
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
            }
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
            }
            // if (this.iosDevice) {
                this.datepickerStyle['width'] = '88vw';
            // }
            this.datepickerPanelStyle = {
                'min-width': '10em',
                'scale': '0.6',
            };
        }
        if (!this.iosDevice && this.datePicker.overlayVisible) {
            this.datePicker.hideOverlay();
        }
    }
    getViewpointStyleClass(): string {
        let styleClass: string = "view-screen";
        // if (this.iosDevice) {
            styleClass += " full-screen";
        // }
        return styleClass;
    }
    getCardStyleCard() :string {
        let styleClass: string = "";
        // if (this.iosDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    getFieldStyleClass(additionalClass?: string): string {
        let styleClass: string = additionalClass ? additionalClass : "";
        // if (this.iosDevice) {
            styleClass += " full-screen-field";
        // }
        return styleClass;
    }
    getButtonStyleClass(additionalClass: string): string {
        // return this.iosDevice ? "full-screen-button " + additionalClass : "button " + additionalClass;
        return "full-screen-button " + additionalClass;
    }
    initFormGroup() {
        let defaultLot = new Lot();
        this.formGroup = new FormGroup<any>({
            title: new FormControl(defaultLot.title, [Validators.required, requiredField()]),
            lot_description: new FormControl(defaultLot.lot_description),
            acquisition_date: new FormControl(defaultLot.acquisition_date),
            cost: new FormControl(defaultLot.cost, [validCost()])
        });
        setTimeout(() => {
            this.titleInputField.nativeElement.focus();
            this.titleInputField.nativeElement.setSelectionRange(this.titleInputField.nativeElement.value.length,
            this.titleInputField.nativeElement.value.length);
        }, 10);
    }
    setFormGroup(l: Lot) {
        this.formGroup.reset({
            title: l.title,
            lot_description: l.lot_description,
            acquisition_date: l.acquisition_date,
            cost: l.cost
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
                title: "Cancel Lot Edit",
                content: "Are you sure you would like to stop editing this lot entry?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.router.navigateByUrl(`/lot/${this.#lotID}`).then();
            }
        })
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
                this.lotService.deleteLot(this.#lotID).subscribe({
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
    saveUpdatedLot() {
        if (!this.validate()) {
            return;
        }
        this.lot = Lot.assign(this.formGroup.value);
        let handleResult = {
            next: () => {
                this.router.navigateByUrl(`/lot/${this.#lotID}`).then();
            },
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.lot.id = this.#lotID;
        this.lotService.updateLot(this.lot).subscribe(handleResult);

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
        for (let k of keys) {
            let fc = this.formGroup.get(k);
            if (!fc) continue;
            fc.setErrors({'invalid': ve.validation_errors[k].join(',')});
            this.fieldErrors[k] = ve.validation_errors[k].join(',');
        }
    }
    validate():boolean {
        return this.formGroup.valid;
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.deleteLot();
            } else if (event.ctrlKey) {
                if (this.validate()) {
                    this.saveUpdatedLot();
                }
            } else if (event.altKey) {
                this.cancel();
            }
        }
    }
    addDatePlaceholder() {
        this.datePicker.placeholder = 'Select Date...';
    }
    removeDatePlaceholder() {
        this.datePicker.placeholder = '';
    }
    ionViewWillEnter() {
        this.setDatepickerStyle();
        this.titleInputField.nativeElement.focus();
        this.titleInputField.nativeElement.setSelectionRange(this.titleInputField.nativeElement.value.length, this.titleInputField.nativeElement.value.length);
        this.viewpoint.nativeElement.scrollTop = 0;
    }
}
