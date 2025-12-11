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
    protected nativeDevice: boolean = false;
    @ViewChild('title') private titleInputField!: ElementRef<HTMLInputElement>;
    @ViewChild(DatePicker) private datePicker!: DatePicker;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private route: ActivatedRoute, private router: Router, private lotService: LotService,
                private dialogService: DialogService, private snackBar: MatSnackBar) {}

    ngOnInit() {
        this.nativeDevice = Capacitor.isNativePlatform(); // checking if device being used is a mobile device, because datepicker behaves differently on mobile
        this.initFormGroup();
        this.route.params.subscribe(x => {
            this.#lotID = +x['id'] || 0; // setting the lot id from the route params
            if (this.#lotID) {
                // getting and setting the lot for this page
                this.lotService.getLot(this.#lotID).subscribe(l => {
                    if (l.acquisition_date) {
                        l.acquisition_date = moment(l.acquisition_date).toDate(); // changing the format of the date to be able to be used in the datepicker
                    }
                    this.lot = l;
                    this.setFormGroup(this.lot); // setting the form to this lot's values
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if lot id is not found from route params
            }
        });
    }

    // resetting datepicker style, when the window is resized, as the datepicker style doesn't have any associated media queries in the scss file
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
            this.datepickerStyle['width'] = '88vw';
            this.datepickerPanelStyle = {
                'min-width': '10em',
                'scale': '0.6',
            };
        }
        if (!this.nativeDevice && this.datePicker.overlayVisible) {
            this.datePicker.hideOverlay(); // hiding overlay on desktop devices when the window is resized
        }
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
            this.titleInputField.nativeElement.focus(); // focusing the title field upon entry
            this.titleInputField.nativeElement.setSelectionRange(this.titleInputField.nativeElement.value.length, this.titleInputField.nativeElement.value.length); // setting the cursor to the end of the title field upon entry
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

    // function to provide the label showing the number of remaining characters allowed in the description field
    customCounterFormatter(input: string, maxLength: number) {
        if (input == null) {
            return `${1000} characters remaining`;
        }
        else {
            return `${maxLength - input.length} characters remaining`;
        }
    }
    cancel() {
        // opening cancel confirmation dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Cancel Lot Edit",
                content: "Are you sure you would like to stop editing this lot entry?",
                positive_action: "Yes",
                negative_action: "No"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.router.navigateByUrl(`/lot/${this.#lotID}`).then(); // navigate back to lot's details page, if user clicks 'cancel' and 'yes'
            }
        })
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
                this.lotService.deleteLot(this.#lotID).subscribe({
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
    saveUpdatedLot() {
        // if form doesn't validate, then don't save updated lot values
        if (!this.validate()) {
            return;
        }
        this.lot = Lot.assign(this.formGroup.value); // save updated form in lot object
        let handleResult = {
            next: () => {
                this.router.navigateByUrl(`/lot/${this.#lotID}`).then(); // navigate back to lot's details page if lot was successfully updated
            },
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.lot.id = this.#lotID; // setting the lot's id to this page's lot id
        this.lotService.updateLot(this.lot).subscribe(handleResult); // updating lot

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

    // function to allow keyboard shortcuts while on page
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.deleteLot(); // ctrl+alt+enter opens delete dialog
            } else if (event.ctrlKey) {
                if (this.validate()) {
                    this.saveUpdatedLot(); // ctrl+enter simulates clicking the 'save' button
                }
            } else if (event.altKey) {
                this.cancel(); // alt+enter opens cancel dialog
            }
        }
    }

    // show placeholder when datepicker is in focus
    addDatePlaceholder() {
        this.datePicker.placeholder = 'Select Date...';
    }

    // remove placeholder when datepicker is out of focus
    removeDatePlaceholder() {
        this.datePicker.placeholder = '';
    }
    ionViewWillEnter() {
        this.setDatepickerStyle();
        // focusing and setting the cursor to the end of the title field upon entry
        this.titleInputField.nativeElement.focus();
        this.titleInputField.nativeElement.setSelectionRange(this.titleInputField.nativeElement.value.length, this.titleInputField.nativeElement.value.length);
        this.viewpoint.nativeElement.scrollTop = 0; // scroll to top of page in case page was navigated out of when user was not at top of page
    }
}
