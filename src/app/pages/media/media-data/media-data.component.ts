import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Media} from '@app/models/media.model';
import {HttpErrorResponse} from '@angular/common/http';
import {Navigation, Router} from '@angular/router';
import {MediaService} from '@app/services/media.service';
import {ObjectSelectComponent} from '@app/widgets/object-select/object-select.component';
import {MatButton, MatFabButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {ValidationError} from '@app/models/validation-error.model';
import {MatSelectModule} from '@angular/material/select';
import {DialogService} from '@devfu/common';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {requiredField, validObject, validOrdinal} from '@app/helpers/validator.helper';
import {DialogSelectComponent} from '@app/widgets/dialog-select/dialog-select.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatCheckbox} from '@angular/material/checkbox';
import {CapacitorScan, CapacitorScanEnabled} from "@app/helpers/barcode.helper";

@Component({
    selector: 'app-media-data',
    templateUrl: './media-data.component.html',
    styleUrls: ['./media-data.component.scss'],
    imports: [
        IonContent,
        IonHeader,
        NavbarComponent,
        ReactiveFormsModule,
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
        MatSelectModule,
        ObjectSelectComponent,
        MatCheckbox,
        MatFabButton,
    ]
})
export class MediaDataComponent implements OnInit {
    protected media: Media = new Media();
    protected formGroup!: FormGroup;
    protected mediaTypes: string[] = ['UHD', 'BD', 'DVD', 'Collection', 'Case'];
    protected enteredBarcode: boolean = false;
    #error: any;
    protected fieldErrors: { [field: string]: string } = {};
    #currentLot: number = -1;
    #currentParent: number = -1;
    #currentMediaType: string = 'no type';
    #currentNavigation: Navigation | null = null;
    protected saving: boolean = false;
    protected capacitorScanEnabled: boolean = false;
    @ViewChild('barcode') private initialBarcodeEntry!: ElementRef<HTMLInputElement>;
    @ViewChild('parent') private parentField!: ObjectSelectComponent;
    @ViewChild('lot') private lotField!: ObjectSelectComponent;
    @ViewChild('title') titleInputField!: ElementRef<HTMLInputElement>;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;
    constructor(private snackBar:MatSnackBar, private mediaService: MediaService, private router: Router,
                private dialogService: DialogService) {}

    ngOnInit() {
        CapacitorScanEnabled().then(result => {
            this.capacitorScanEnabled = result; // boolean value of if barcode and qr-code scanning is available on device
        });
        this.initFormGroup();
        // setting the barcode field to the searchbar value from the media view page, if that is where the user navigated from
        this.#currentNavigation = this.router.getCurrentNavigation();
        if (this.#currentNavigation != null) {
            this.formGroup.get('barcode')?.reset(this.#currentNavigation.extras.state?.['searchbarInput']);
        }
    }
    initFormGroup() {
        let defaultMedia = new Media();
        this.formGroup = new FormGroup<any>({
            barcode: new FormControl(defaultMedia.barcode),
            title: new FormControl(defaultMedia.title, [Validators.required, requiredField()]),
            parent: new FormControl(defaultMedia.parent, [validObject()]),
            lot: new FormControl(defaultMedia.lot, [validObject()]),
            media_type: new FormControl(defaultMedia.media_type, [Validators.required]),
            media_condition: new FormControl(defaultMedia.media_condition, [Validators.required, requiredField()]),
            ordinal: new FormControl(defaultMedia.ordinal, [validOrdinal(defaultMedia.parent)]),
            quantity: new FormControl(defaultMedia.quantity, [Validators.required]),
            is_working: new FormControl(defaultMedia.is_working, [Validators.required])
        });
    }
    setFormGroup(m: Media) {
        this.formGroup.reset({
            barcode: m.barcode,
            title: m.title,
            parent: m.parent,
            lot: m.lot,
            media_type: m.media_type,
            media_condition: m.media_condition,
            ordinal: m.ordinal,
            quantity: m.quantity,
            is_working: m.is_working
        });
        // updating validator for ordinal based on new parent id value
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(m.parent));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
        setTimeout(() => {
            // setting the parent and lot object select fields
            this.parentField.setInputs(m.parent);
            this.lotField.setInputs(m.lot);
        }, 200)
    }

    // method to fill the data entry form based on the barcode entered
    autocompleteMediaEntryPageByBarcode() {
        let barcodeEntry: string = this.formGroup.controls['barcode'].value.trim(); // barcode provided by user
        // checking if no barcode was provided
        if (barcodeEntry === '') {
            this.resetForm(); // resetting form for new media entry
            // checking if lot user most recently entered has been saved
            if (this.#currentLot != -1) {
                this.formGroup.controls['lot'].setValue(this.#currentLot); // setting the lot most recently used for a media, as the lot in the lot field for this new media
                setTimeout(() => {
                    this.lotField.setInputs(this.#currentLot); // setting this lot value in the object-select field
                }, 200);
            }
            else {
                setTimeout(() => {
                    this.parentField.setInputs(0);
                }, 200);
            }
            // checking if parent user most recently entered has been saved
            if (this.#currentParent != -1) {
                this.formGroup.controls['parent'].setValue(this.#currentParent); // setting the parent most recently used for a media, as the parent in the parent field for this new media
                // updating validator for ordinal based on new parent id value
                this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
                this.formGroup.controls['ordinal'].updateValueAndValidity();
                setTimeout(() => {
                    this.parentField.setInputs(this.#currentParent); // setting this parent value in the object-select field
                }, 200);
            }
            else {
                setTimeout(() => {
                    this.lotField.setInputs(0);
                }, 200);
            }
            // checking if media type user most recently entered has been saved
            if (this.#currentMediaType !== 'no type') {
                this.formGroup.controls['media_type'].setValue(this.#currentMediaType); // setting the media type most recently used for a media, as the media type in the media type field for this new media
            }
            this.enteredBarcode = true; // boolean flag, where true shows full data entry form and false shows only the barcode field
            setTimeout(() => {
                this.titleInputField.nativeElement.focus(); // focusing the title field, as that is first field user will generally enter
            }, 50);
        }
        else {
            // getting all media across all users with barcode entered
            this.mediaService.getMediaByBarcode(barcodeEntry).subscribe(mediaResults => {
                // checking if only one media entry with that barcode has been found in database
                if (mediaResults.length == 1) {
                    this.media = mediaResults[0]; // saving that media
                    // checking if it found a media item, because if not, set parent and media type fields to the most recently used for a media item, if that information has been saved
                    if (this.media.id == 0) {
                        if (this.#currentParent != -1) {
                            this.media.parent = this.#currentParent;
                        }
                        if (this.#currentMediaType !== 'no type') {
                            this.media.media_type = this.#currentMediaType;
                        }
                    }
                    else {
                        this.#currentParent = -1;
                        this.#currentMediaType = 'no type';
                    }
                    // checking if lot user most recently entered has been saved
                    if (this.#currentLot != -1) {
                        this.media.lot = this.#currentLot; // setting the lot most recently used for a media, as the lot in the lot field for this new media
                    }
                    this.setFormGroup(this.media); // setting this form to the media's values
                    this.enteredBarcode = true; // showing full data entry form
                    setTimeout(() => {
                        this.titleInputField.nativeElement.focus(); // focusing the title field, as that is first field user will generally enter
                        this.viewpoint.nativeElement.scrollTop = 0; // scroll user to top of page
                    }, 50)
                }
                else {
                    // opening multiple barcode match dialog
                    this.dialogService.open<DialogSelectComponent>(DialogSelectComponent, {
                        data: {
                            title: "Multiple Matches",
                            media_items: mediaResults,
                            positive_action: "New",
                            negative_action: "Cancel"
                        }
                    }).subscribe(dialogRef => {
                        // checking if media item has been selected
                        if (typeof dialogRef === 'object') {
                            this.media = dialogRef; // saving the media item selected
                            this.#currentParent = -1; // removing the saved most recent parent, as user is using media from database as autofill for form
                            this.#currentMediaType = 'no type'; // removing the saved most recent media type, as user is using media from database as autofill for form
                            // checking if lot user most recently entered has been saved
                            if (this.#currentLot != -1) {
                                this.media.lot = this.#currentLot; // setting the lot most recently used for a media, as the lot in the lot field for this new media
                            }
                            this.setFormGroup(this.media); // setting this form to the media's values
                            this.enteredBarcode = true; // showing full data entry form
                            setTimeout(() => {
                                this.titleInputField.nativeElement.focus(); // focusing the title field, as that is first field user will generally enter
                                this.viewpoint.nativeElement.scrollTop = 0; // scroll user to top of page
                            }, 50)
                        }
                        // no media was selected
                        else if (dialogRef === 'new') {
                            this.resetForm(); // resetting form for new media entry
                            // checking if lot user most recently entered has been saved
                            if (this.#currentLot != -1) {
                                this.formGroup.controls['lot'].setValue(this.#currentLot); // setting the lot most recently used for a media, as the lot in the lot field for this new media
                                setTimeout(() => {
                                    this.lotField.setInputs(this.#currentLot); // setting this lot value in the object-select field
                                }, 200);
                            }
                            else {
                                setTimeout(() => {
                                    this.parentField.setInputs(0);
                                }, 200);
                            }
                            // checking if parent user most recently entered has been saved
                            if (this.#currentParent != -1) {
                                this.formGroup.controls['parent'].setValue(this.#currentParent); // setting the parent most recently used for a media, as the parent in the parent field for this new media
                                // updating validator for ordinal based on new parent id value
                                this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
                                this.formGroup.controls['ordinal'].updateValueAndValidity();
                                setTimeout(() => {
                                    this.parentField.setInputs(this.#currentParent); // setting this parent value in the object-select field
                                }, 200);
                            }
                            else {
                                setTimeout(() => {
                                    this.lotField.setInputs(0);
                                }, 200);
                            }
                            // checking if media type user most recently entered has been saved
                            if (this.#currentMediaType !== 'no type') {
                                this.formGroup.controls['media_type'].setValue(this.#currentMediaType); // setting the media type most recently used for a media, as the media type in the media type field for this new media
                            }
                            this.enteredBarcode = true; // showing full data entry form
                            setTimeout(() => {
                                this.formGroup.controls['barcode'].setValue(barcodeEntry); // setting barcode field on form to what was entered by the user initially
                                this.titleInputField.nativeElement.focus(); // focusing the title field, as that is first field user will generally enter
                            }, 50);
                        }
                    });
                }
            });
        }
    }
    cancel() {
        // checking if user has entered barcode in first view, as the dialog message changes based which view the user is in, in this component
        if (this.enteredBarcode) {
            // opening media cancel confirmation dialog
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Cancel Media",
                    content: "Are you sure you would like to cancel this media entry?",
                    positive_action: "Yes",
                    negative_action: "No"
                }
            }).subscribe(dialogRef => {
                if (dialogRef === 'confirm') {
                    this.router.navigateByUrl('/media').then(); // navigate back to media view page, if user clicks 'cancel' and 'yes'
                }
            });
        }
        else {
            // opening barcode cancel confirmation dialog
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Cancel Barcode",
                    content: "Are you sure you would like to cancel this barcode entry?",
                    positive_action: "Yes",
                    negative_action: "No"
                }
            }).subscribe(dialogRef => {
                if (dialogRef === 'confirm') {
                    this.router.navigateByUrl('/media').then(); // navigate back to media view page, if user clicks 'cancel' and 'yes'
                }
            });
        }
    }
    save() {
        // if form doesn't validate, then don't save
        if (!this.validate()) {
            return;
        }
        this.media = Media.assign(this.formGroup.value); // saves form as media object
        let handleResult = {
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.mediaService.createMedia(this.media).subscribe(handleResult); // post media object to server
        setTimeout(() => {
            this.snackBar.open(`Media '${this.media.title}' saved`, 'Dismiss'); // display snack bar with media title after 200ms
        }, 200);
    }
    saveAndLeave() {
        this.saving = true;
        this.save();
        // removing the saved most recent parent, lot and media type, as user has left media data entry page
        this.#currentLot = -1;
        this.#currentParent = -1;
        this.#currentMediaType = 'no type';
        this.router.navigateByUrl('/media').then(); // navigate back to media view page
    }
    saveAndNew() {
        this.saving = true;
        this.save();
        // saving most recent parent, lot and media type, as user is entering another media
        this.#currentLot = this.media.lot;
        this.#currentParent = this.media.parent;
        this.#currentMediaType = this.media.media_type;
        this.resetForm(); // reset form as user is going to enter another media
        this.enteredBarcode = false; // hide full data entry form, as user is entering another media
        setTimeout(() => {
            this.initialBarcodeEntry.nativeElement.focus(); // focus initial barcode field
            this.saving = false;
        }, 100);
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
    validate(): boolean {
        return this.formGroup.valid;
    }
    resetForm() {
        let defaultMedia = new Media();
        this.formGroup.reset({
            barcode: defaultMedia.barcode,
            title: defaultMedia.title,
            parent: defaultMedia.parent,
            lot: defaultMedia.lot,
            media_type: defaultMedia.media_type,
            media_condition: defaultMedia.media_condition,
            ordinal: defaultMedia.ordinal,
            quantity: defaultMedia.quantity,
            is_working: defaultMedia.is_working
        });
        // updating validator for ordinal based on new parent id value
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(defaultMedia.parent));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
        if (this.enteredBarcode) {
            // resetting the parent and lot object select fields if full data entry form is shown to user
            this.parentField.setInputs(defaultMedia.parent);
            this.lotField.setInputs(defaultMedia.lot);
        }
    }
    ionViewWillEnter() {
        this.enteredBarcode = false;
        this.saving = false;
        // removing the saved most recent parent, lot and media type
        this.#currentLot = -1;
        this.#currentParent = -1;
        this.#currentMediaType = 'no type';
        setTimeout(() => {
            this.initialBarcodeEntry.nativeElement.focus(); // focus initial barcode field
        }, 50);
    }
    ionViewWillLeave() {
        this.#currentNavigation = null; // resetting navigation variable
    }
    ionViewDidLeave() {
        this.resetForm(); // resetting form, when user leaves page
    }

    // function to allow keyboard shortcuts when saving or leaving form on all field expect those that are object-select
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey && !this.saving) {
                this.cancel(); // ctrl+alt+enter opens cancel dialog
            } else if (event.ctrlKey) {
                if (!this.enteredBarcode) {
                    this.autocompleteMediaEntryPageByBarcode(); // ctrl+enter when only barcode field is shown simulates clicking the 'next' button
                }
                else {
                    if (this.validate() && !this.saving) {
                        this.saveAndLeave(); // ctrl+enter when full data entry form is shown simulates clicking the 'save' button
                    }
                }
            } else if (event.altKey) {
                if (this.enteredBarcode) {
                    if (this.validate() && !this.saving) {
                        this.saveAndNew(); // alt+enter when full data entry form is shown simulates clicking the 'save and new' button
                    }
                }
            }
        }
    }

    // function for valid key presses, while in ordinal field to ensure no non-numeric characters can be entered in what is only a numeric allowed field
    handleKeyDown(event: KeyboardEvent) {
        let allowed_press = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Enter"];
        if (allowed_press.includes(event.key)) {
            return true;
        }
        else {
            return /^[0-9]*$/.test(event.key);
        }
    }

    // function to set the correct value of the formControls in this component's form to the object select fields' values
    setObjectSelectFormControlValue(input: any, type: string) {
        if (!input) {
            // if input is a falsy value, set the form values to default (empty), e.g. no parent or no lot
            if (type === 'media') {
                this.formGroup.controls['parent'].setValue(0);
            }
            else if (type === 'lot') {
                this.formGroup.controls['lot'].setValue(0);
            }
        } else if (typeof input === 'number') {
            // if a number is provided, then a media or lot has been selected from the dropdown, so set the id to the respective formControl
            if (type === 'media') {
                if (input == -1) {
                    this.formGroup.controls['parent'].setValue(-1);
                }
                else {
                    this.formGroup.controls['parent'].setValue(input);
                }
            } else if (type === 'lot') {
                if (input == -1) {
                    this.formGroup.controls['lot'].setValue(-1);
                }
                else {
                    this.formGroup.controls['lot'].setValue(input);
                }
            }
        } else if (input && type === "media") {
            this.formGroup.controls['parent'].setValue(input.id); // set the value of the parent, based on the media entered as parent in the parent object-select field
        } else if (input && type === "lot") {
            this.formGroup.controls['lot'].setValue(input.id); // set the value of the lot, based on the lot entered in the lot object-select field
        }
        // updating validator for ordinal based on new parent id value
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
    }

    // function to allow keyboard shortcuts when saving or leaving form on only object-select fields
    handleKeyEntry(key: string) {
        if (key === 'cancel' && !this.saving) {
            this.cancel();
        } else if (this.validate() && !this.saving) {
            if (key === 'save') {
                this.saveAndLeave();
            } else if (key === 'save and new') {
                this.saveAndNew();
            }
        }
    }

    // barcode or qr-code scanning function
    protected async capacitorScan(): Promise<void> {
        const barcodes = await CapacitorScan(); // scanning barcodes
        if (!barcodes?.length) {
            return;// return nothing if no barcodes were found
        }
        // looping through array of barcodes found
        for (const barcode of barcodes) {
            const data = barcode.displayValue; // getting the barcode string value
            this.formGroup.get('barcode')?.setValue(data); // setting the value of the barcode field to the code found
        }
        this.initialBarcodeEntry.nativeElement.focus(); // focusing searchbar after scanning, because now user can click ctrl+enter or 'next' button to view the data entry form for that barcode
    }
}
