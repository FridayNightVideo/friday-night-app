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
import {validObject} from '@app/helpers/validator.helper';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatCheckbox} from '@angular/material/checkbox';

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
    protected fieldErrors: { [field: string]: string } = {};
    protected editing: boolean = false;
    protected left_button: string = 'Back';
    protected right_button: string = 'Edit';
    @ViewChild('barcode') private barcodeInputField!: ElementRef<HTMLInputElement>;
    @ViewChild('back', {read: ElementRef}) private backButton!: ElementRef<HTMLButtonElement>;
    @ViewChild('parent') private parentField!: ObjectSelectComponent;
    @ViewChild('lot') private lotField!: ObjectSelectComponent;

    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.initFormGroup();
        this.route.params.subscribe(x => {
            this.#mediaID = +x['id'] || 0;
            if (this.#mediaID) {
                this.mediaService.getMedia(this.#mediaID).subscribe(m => {
                    this.media = m;
                    this.setFormGroup(this.media);
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then();
            }
        });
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
            ordinal: new FormControl(defaultMedia.ordinal),
            quantity: new FormControl(defaultMedia.quantity, [Validators.required]),
            is_working: new FormControl(defaultMedia.is_working, [Validators.required])
        });
        this.formGroup.disable();
        setTimeout(() => {
            this.backButton.nativeElement.focus();
        }, 10);
    }
    goBackToView() {
        this.editing = false;
        this.left_button = 'Back';
        this.right_button = 'Edit';
        this.setFormGroup(this.media);
        this.formGroup.disable();
        this.parentField.disable();
        this.lotField.disable();
        this.backButton.nativeElement.focus();
    }
    backOrCancel() {
        if (this.editing) {
            this.dialogService.open<DialogComponent>(DialogComponent, {
                data: {
                    title: "Cancel Media Edit",
                    content: "Are you sure you would like to stop editing this media entry?",
                    positive_action: "Yes",
                    negative_action: "No"
                }
            }).subscribe(dialog => {
                if (dialog === 'confirm') {
                    this.goBackToView();
                }
            });
        }
        else {
            this.router.navigateByUrl('/media').then();
        }
    }
    deleteMedia(current_media: Media) {
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Media?",
                content: "Are you sure you want to permanently delete this media?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            if (dialogRef === 'confirm') {
                this.mediaService.deleteMedia(current_media.id).subscribe({
                    next: () => {
                        this.snackBar.open(`Media '${current_media.title}' deleted`, 'Dismiss');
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
    editOrSave() {
        if (this.editing) {
            if (!this.validate()) {
                return;
            }
            this.media = Media.assign(this.formGroup.value);
            let handleResult = {
                next: () => {
                    this.goBackToView();
                    this.parentField.refresh();
                },
                error: (e: HttpErrorResponse) => this.handleError(e)
            };
            this.media.id = this.#mediaID;
            this.mediaService.updateMedia(this.media).subscribe(handleResult);
        }
        else {
            this.editing = true;
            this.formGroup.enable();
            this.parentField.enable();
            this.lotField.enable();
            this.left_button = 'Cancel';
            this.right_button = 'Save';
            this.barcodeInputField.nativeElement.focus();
            this.barcodeInputField.nativeElement.setSelectionRange(this.barcodeInputField.nativeElement.value.length,
                                                                   this.barcodeInputField.nativeElement.value.length);
        }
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
        if (this.editing) {
            return this.formGroup.valid;
        }
        else {
            return true;
        }
    }
    ionViewWillLeave() {
        this.editing = false;
        this.left_button = 'Back';
        this.right_button = 'Edit';
        this.formGroup.disable();
        this.parentField.disable();
        this.lotField.disable();
        this.backButton.nativeElement.focus();
    }
    ionViewWillEnter() {
        this.backButton.nativeElement.focus();
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.backOrCancel();
            } else if (event.ctrlKey) {
                if (this.validate()) {
                    this.editOrSave();
                }
            }
        }
    }
    handleKeyEntry(key: string) {
        if (key === 'cancel') {
            this.backOrCancel();
        } else if (this.validate()) {
            if (key === 'save') {
                this.editOrSave();
            }
        }
    }
}
