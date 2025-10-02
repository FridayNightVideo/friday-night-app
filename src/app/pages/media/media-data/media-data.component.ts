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
import {Capacitor} from "@capacitor/core";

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
    protected nativeDevice: boolean = false;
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
        this.nativeDevice = Capacitor.isNativePlatform();
        CapacitorScanEnabled().then(result => {
            this.capacitorScanEnabled = result;
        });
        this.initFormGroup();
        this.#currentNavigation = this.router.getCurrentNavigation();
        if (this.#currentNavigation != null) {
            this.formGroup.get('barcode')?.reset(this.#currentNavigation.extras.state?.['searchbarInput']);
        }
    }
    getViewpointStyleClass(type: string): string {
        let styleClass: string = type + "-screen";
        // if (this.nativeDevice) {
            styleClass += "  full-" + type + "-screen";
        // }
        // else {
        //     styleClass += "  no-full-" + type + "-screen";
        // }
        return styleClass;
    }
    getCardStyleClass(type: string) :string {
        let styleClass: string = "";
        if (type === 'data-entry') {
            styleClass = type + "-card";
        }
        // if (this.nativeDevice) {
            if (type === 'initial') {
                styleClass = "full-screen-initial-card";
            }
            else if (type === 'data-entry') {
                styleClass += " full-screen-card";
            }
        // }
        return styleClass;
    }
    getCardHeaderStyleClass(): string {
        let styleClass: string = "data-entry-header";
        // if (!this.nativeDevice) {
        //     styleClass = "data-entry-header";
        // }
        return styleClass;
    }
    getCardContentStyleClass(): string {
        let styleClass: string = "";
        // if (!this.nativeDevice) {
        //     styleClass = "data-card-content";
        // }
        return styleClass;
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
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(m.parent));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
        setTimeout(() => {
            this.parentField.setInputs(m.parent);
            this.lotField.setInputs(m.lot);
        }, 200)
    }
    autocompleteMediaEntryPageByBarcode() {
        let barcodeEntry: string = this.formGroup.controls['barcode'].value.trim();
        if (barcodeEntry === '') {
            this.resetForm();
            if (this.#currentLot != -1) {
                this.formGroup.controls['lot'].setValue(this.#currentLot);
                setTimeout(() => {
                    this.lotField.setInputs(this.#currentLot);
                }, 200);
            }
            else {
                setTimeout(() => {
                    this.parentField.setInputs(0);
                }, 200);
            }
            if (this.#currentParent != -1) {
                this.formGroup.controls['parent'].setValue(this.#currentParent);
                this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
                this.formGroup.controls['ordinal'].updateValueAndValidity();
                setTimeout(() => {
                    this.parentField.setInputs(this.#currentParent);
                }, 200);
            }
            else {
                setTimeout(() => {
                    this.lotField.setInputs(0);
                }, 200);
            }
            if (this.#currentMediaType !== 'no type') {
                this.formGroup.controls['media_type'].setValue(this.#currentMediaType);
            }
            this.enteredBarcode = true;
            setTimeout(() => {
                this.titleInputField.nativeElement.focus();
            }, 50);
        }
        else {
            this.mediaService.getMediaByBarcode(barcodeEntry).subscribe(mediaResults => {
                if (mediaResults.length == 1) {
                    this.media = mediaResults[0];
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
                    if (this.#currentLot != -1) {
                        this.media.lot = this.#currentLot;
                    }
                    this.setFormGroup(this.media);
                    this.enteredBarcode = true;
                    setTimeout(() => {
                        this.titleInputField.nativeElement.focus();
                        this.viewpoint.nativeElement.scrollTop = 0;
                    }, 50)
                }
                else {
                    this.dialogService.open<DialogSelectComponent>(DialogSelectComponent, {
                        data: {
                            title: "Multiple Matches",
                            media_items: mediaResults,
                            positive_action: "New",
                            negative_action: "Cancel"
                        }
                    }).subscribe(dialogRef => {
                        if (typeof dialogRef === 'object') {
                            this.media = dialogRef;
                            this.#currentParent = -1;
                            this.#currentMediaType = 'no type';
                            if (this.#currentLot != -1) {
                                this.media.lot = this.#currentLot;
                            }
                            this.setFormGroup(this.media);
                            this.enteredBarcode = true;
                            setTimeout(() => {
                                this.titleInputField.nativeElement.focus();
                                this.viewpoint.nativeElement.scrollTop = 0;
                            }, 50)
                        }
                        else if (dialogRef === 'new') {
                            this.resetForm();
                            if (this.#currentLot != -1) {
                                this.formGroup.controls['lot'].setValue(this.#currentLot);
                                setTimeout(() => {
                                    this.lotField.setInputs(this.#currentLot);
                                }, 200);
                            }
                            else {
                                setTimeout(() => {
                                    this.parentField.setInputs(0);
                                }, 200);
                            }
                            if (this.#currentParent != -1) {
                                this.formGroup.controls['parent'].setValue(this.#currentParent);
                                this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
                                this.formGroup.controls['ordinal'].updateValueAndValidity();
                                setTimeout(() => {
                                    this.parentField.setInputs(this.#currentParent);
                                }, 200);
                            }
                            else {
                                setTimeout(() => {
                                    this.lotField.setInputs(0);
                                }, 200);
                            }
                            if (this.#currentMediaType !== 'no type') {
                                this.formGroup.controls['media_type'].setValue(this.#currentMediaType);
                            }
                            this.enteredBarcode = true;
                            setTimeout(() => {
                                this.formGroup.controls['barcode'].setValue(barcodeEntry);
                                this.titleInputField.nativeElement.focus();
                            }, 50);
                        }
                    });
                }
            });
        }
    }
    cancel() {
        if (this.enteredBarcode) {
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Cancel Media",
                    content: "Are you sure you would like to cancel this media entry?",
                    positive_action: "Yes",
                    negative_action: "No"
                }
            }).subscribe(dialogRef => {
                if (dialogRef === 'confirm') {
                    this.router.navigateByUrl('/media').then();
                }
            });
        }
        else {
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Cancel Barcode",
                    content: "Are you sure you would like to cancel this barcode entry?",
                    positive_action: "Yes",
                    negative_action: "No"
                }
            }).subscribe(dialogRef => {
                if (dialogRef === 'confirm') {
                    this.router.navigateByUrl('/media').then();
                }
            });
        }
    }
    save() {
        if (!this.validate()) {
            return;
        }
        this.media = Media.assign(this.formGroup.value);
        let handleResult = {
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.mediaService.createMedia(this.media).subscribe(handleResult);
        setTimeout(() => {
            this.snackBar.open(`Media '${this.media.title}' saved`, 'Dismiss');
        }, 200);
    }
    saveAndLeave() {
        this.saving = true;
        this.save();
        this.#currentLot = -1;
        this.#currentParent = -1;
        this.#currentMediaType = 'no type';
        this.router.navigateByUrl('/media').then();
    }
    saveAndNew() {
        this.saving = true;
        this.save();
        this.#currentLot = this.media.lot;
        this.#currentParent = this.media.parent;
        this.#currentMediaType = this.media.media_type;
        this.resetForm();
        this.enteredBarcode = false;
        setTimeout(() => {
            this.initialBarcodeEntry.nativeElement.focus();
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
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(defaultMedia.parent));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
        if (this.enteredBarcode) {
            this.parentField.setInputs(defaultMedia.parent);
            this.lotField.setInputs(defaultMedia.lot);
        }
    }
    ionViewWillEnter() {
        this.enteredBarcode = false;
        this.saving = false;
        this.#currentLot = -1;
        this.#currentParent = -1;
        this.#currentMediaType = 'no type';
        setTimeout(() => {
            this.initialBarcodeEntry.nativeElement.focus();
        }, 50);
    }
    ionViewWillLeave() {
        // this.resetForm();
        // this.enteredBarcode = false;
        this.#currentNavigation = null;
    }
    ionViewDidLeave() {
        this.resetForm();
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey && !this.saving) {
                this.cancel();
            } else if (event.ctrlKey) {
                if (!this.enteredBarcode) {
                    this.autocompleteMediaEntryPageByBarcode();
                }
                else {
                    if (this.validate() && !this.saving) {
                        this.saveAndLeave();
                    }
                }
            } else if (event.altKey) {
                if (this.enteredBarcode) {
                    if (this.validate() && !this.saving) {
                        this.saveAndNew();
                    }
                }
            }
        }
    }
    handleKeyDown(event: KeyboardEvent) {
        let allowed_press = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Enter"];
        if (allowed_press.includes(event.key)) {
            return true;
        }
        else {
            return /^[0-9]*$/.test(event.key);
        }
    }
    setObjectSelectFormControlValue(input: any, type: string) {
        if (!input) {
            if (type === 'media') {
                this.formGroup.controls['parent'].setValue(0);
            }
            else if (type === 'lot') {
                this.formGroup.controls['lot'].setValue(0);
            }
        } else if (typeof input === 'number') {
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
            this.formGroup.controls['parent'].setValue(input.id);
        } else if (input && type === "lot") {
            this.formGroup.controls['lot'].setValue(input.id);
        }
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(this.formGroup.controls['parent'].value));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
    }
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
    protected async capacitorScan(): Promise<void> {
        const barcodes = await CapacitorScan();
        if (!barcodes?.length) {
            return;
        }
        for (const barcode of barcodes) {
            const data = barcode.displayValue;
            this.formGroup.get('barcode')?.setValue(data);
        }
        this.initialBarcodeEntry.nativeElement.focus();
    }
}
