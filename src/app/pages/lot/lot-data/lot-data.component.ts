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
        this.nativeDevice = Capacitor.isNativePlatform(); // checking if device being used is a mobile device, because datepicker behaves differently on mobile
        this.initFormGroup();
        // setting the title field to the searchbar value from the lot view page, if that is where the user navigated from
        this.#currentNavigation = this.router.getCurrentNavigation();
        if (this.#currentNavigation != null) {
            this.formGroup.get('title')?.reset(this.#currentNavigation.extras.state?.['searchbarInput']);
        }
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
            this.datepickerStyle['width'] = '88vw';
            this.datepickerPanelStyle = {
                'min-width': '10em',
                'scale': '0.6'
            }
        }
        if (!this.nativeDevice && this.date_picker.overlayVisible) {
            this.date_picker.hideOverlay(); // hiding overlay on desktop devices when the window is resized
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
                title: 'Cancel Lot',
                content: 'Are you sure you would like to cancel this lot entry?',
                positive_action: 'Yes',
                negative_action: 'No'
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.router.navigateByUrl('/lot').then(); // navigate back to lot view page, if user clicks 'cancel' and 'yes'
            }
        })
    }
    save() {
        // if form doesn't validate, then don't save
        if (!this.validate()) {
            return;
        }
        this.#lot = Lot.assign(this.formGroup.value); // saves form as lot object
        let handleResult = {
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.lotService.createLot(this.#lot).subscribe(handleResult); // post lot object to server
        setTimeout(() => {
            this.snackBar.open(`Lot '${this.#lot.title}' saved`, 'Dismiss'); // display snack bar with lot title after 200ms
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
        // resetting form for new entry without reload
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

    // show placeholder when datepicker is in focus
    dateFocus() {
        this.date_picker.placeholder = 'Select Date...';
    }

    // remove placeholder when datepicker is out of focus
    dateBlur() {
        this.date_picker.placeholder = '';
    }
    ionViewWillEnter() {
        this.saving = false;
        this.setDatepickerStyle();
        setTimeout(() => {
            this.titleInputField.nativeElement.focus();
            this.viewpoint.nativeElement.scrollTop = 0; // scroll to top of page in case page was navigated out of when user was not at top of page
        }, 50);
        if (this.#currentNavigation != null) {
            if (this.#currentNavigation.extras.state?.['searchbarInput'] == null) {
                this.resetForm(); // resetting form if no searchbar value provided
            }
        }
        else {
            this.resetForm(); // resetting form if user didn't navigate from lot view page
        }
    }
    ionViewWillLeave() {
        this.#currentNavigation = null; // resetting navigation variable
    }

    // function to allow keyboard shortcuts when saving or leaving form
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey && !this.saving) {
                this.cancel(); // ctrl+alt+enter opens cancel dialog
            } else if (event.ctrlKey) {
                if (this.validate() && !this.saving) {
                    this.saveAndLeave(); // ctrl+enter simulates clicking the 'save' button
                }
            } else if (event.altKey) {
                if (this.validate() && !this.saving) {
                    this.saveAndNew(); // alt+enter simulates clicking the 'save and new' button
                }
            }
        }
    }
}
