import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {MediaService} from '@app/services/media.service';
import {Media} from '@app/models/media.model';
import {DialogService} from '@devfu/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {ObjectSelectComponent} from '@app/widgets/object-select/object-select.component';
import {HttpErrorResponse} from '@angular/common/http';
import {ValidationError} from '@app/models/validation-error.model';
import {DialogComponent} from '@app/widgets/dialog/dialog.component';
import {validObject, validOrdinal} from '@app/helpers/validator.helper';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatCheckbox} from '@angular/material/checkbox';
import {Capacitor} from "@capacitor/core";

@Component({
    selector: 'app-media-edit',
    templateUrl: './media-edit.component.html',
    styleUrls: ['./media-edit.component.scss'],
  imports: [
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
    MatSelectModule,
    MatSuffix,
    NavbarComponent,
    ObjectSelectComponent,
    ReactiveFormsModule,
    MatCheckbox
  ]
})
export class MediaEditComponent  implements OnInit {
    #mediaID = 0;
    protected media: Media = new Media();
    protected formGroup!: FormGroup;
    protected media_types: string[] = ['UHD', 'BD', 'DVD', 'Collection', 'Case'];
    #error: any;
    protected nativeDevice: boolean = false;
    protected fieldErrors: { [field: string]: string } = {};
    @ViewChild('barcode') private barcodeInputField!: ElementRef<HTMLInputElement>;
    @ViewChild('parent') private parentField!: ObjectSelectComponent;
    @ViewChild('lot') private lotField!: ObjectSelectComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.nativeDevice = Capacitor.isNativePlatform();
        this.initFormGroup();
        this.route.params.subscribe(x => {
            this.#mediaID = +x['id'] || 0;
            if (this.#mediaID) {
                this.mediaService.getMedia(this.#mediaID).subscribe(m => {
                    this.media = m;
                    setTimeout(() => {
                      this.parentField.refresh();
                    }, 0);
                    this.setFormGroup(this.media);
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
            styleClass += "  full-view-screen";
        // }
        // else {
        //     styleClass += " no-full-view-screen";
        // }
        return styleClass;
    }
    getCardStyleClass() :string {
        let styleClass: string = "view-and-edit-card";
        // if (this.nativeDevice) {
            styleClass += " full-screen-card";
        // }
        return styleClass;
    }
    getFieldStyleClass(originalClass: string, type: string, workingField: boolean): string {
        let styleClass = originalClass;
        // if (!this.nativeDevice) {
            if (workingField) {
                if (type === 'working') {
                    styleClass += " working-field";
                }
                else {
                    styleClass += " left-input-field-with-working";
                }
            }
            else {
                styleClass += " " + type + "-input-field";
            }
        // }
        return styleClass;
    }
    initFormGroup() {
        let defaultMedia = new Media();
        this.formGroup = new FormGroup<any>({
            barcode: new FormControl(defaultMedia.barcode),
            title: new FormControl(defaultMedia.title, [Validators.required]),
            parent: new FormControl(defaultMedia.parent, [validObject()]),
            lot: new FormControl(defaultMedia.lot, [validObject()]),
            media_type: new FormControl(defaultMedia.media_type, [Validators.required]),
            media_condition: new FormControl(defaultMedia.media_condition, [Validators.required]),
            ordinal: new FormControl(defaultMedia.ordinal, [validOrdinal(defaultMedia.parent)]),
            quantity: new FormControl(defaultMedia.quantity, [Validators.required]),
            is_working: new FormControl(defaultMedia.is_working, [Validators.required])
        });
        setTimeout(() => {
            this.barcodeInputField.nativeElement.focus();
            this.barcodeInputField.nativeElement.setSelectionRange(this.barcodeInputField.nativeElement.value.length,
                                                                   this.barcodeInputField.nativeElement.value.length);
        }, 10);
    }
    cancel() {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Cancel Media Edit",
                content: "Are you sure you would like to stop editing this media entry?",
                positive_action: "Yes",
                negative_action: "No"
                }
        }).subscribe(dialog => {
            if (dialog === 'confirm') {
                this.router.navigateByUrl(`/media/${this.#mediaID}`).then();
            }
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
                this.mediaService.deleteMedia(this.#mediaID).subscribe({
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
    saveUpdatedMedia() {
        if (!this.validate()) {
            return;
        }
        this.media = Media.assign(this.formGroup.value);
        let handleResult = {
            next: () => {
                this.router.navigateByUrl(`/media/${this.#mediaID}`).then();
            },
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.media.id = this.#mediaID;
        this.mediaService.updateMedia(this.media).subscribe(handleResult);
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
        }, 200);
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
    handleKeyDown(event: KeyboardEvent) {
        let allowed_press = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"];
        if (allowed_press.includes(event.key)) {
            return true;
        }
        else {
            return /^[0-9]*$/.test(event.key);
        }
    }
    validate(): boolean {
        return this.formGroup.valid;
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.deleteMedia();
            } else if (event.ctrlKey) {
                if (this.validate()) {
                    this.saveUpdatedMedia();
                }
            } else if (event.altKey) {
                this.cancel();
            }
        }
    }
    handleKeyEntry(key: string) {
        if (key === 'delete') {
            this.deleteMedia();
        } else if (key === 'cancel') {
            this.cancel();
        } else if (this.validate()) {
            if (key === 'save') {
                this.saveUpdatedMedia();
            }
        }
    }
    ionViewWillEnter() {
        this.viewpoint.nativeElement.scrollTop = 0;
    }
}
