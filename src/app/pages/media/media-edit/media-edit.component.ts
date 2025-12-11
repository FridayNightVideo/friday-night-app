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
    @ViewChild('barcode') private barcodeInputField!: ElementRef<HTMLInputElement>;
    @ViewChild('parent') private parentField!: ObjectSelectComponent;
    @ViewChild('lot') private lotField!: ObjectSelectComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService,
                private dialogService: DialogService, private snackBar:MatSnackBar) {}

    ngOnInit() {
        this.initFormGroup();
        this.route.params.subscribe(x => {
            this.#mediaID = +x['id'] || 0; // setting the media id from the route params
            if (this.#mediaID) {
                // getting and setting the media for this page
                this.mediaService.getMedia(this.#mediaID).subscribe(m => {
                    this.media = m;
                    setTimeout(() => {
                        this.parentField.refresh(); // updating the parent object select field, as new media collections could have been added
                    }, 0);
                    this.setFormGroup(this.media); // setting the form to this media's values
                });
            }
            else {
                this.router.navigateByUrl('error/not-found').then(); // navigate to not-found page if media id is not found from route params
            }
        });
    }

    // styling for the fields for each property of media
    getFieldStyleClass(originalClass: string, type: string, workingField: boolean): string {
        let styleClass = originalClass;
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
            this.barcodeInputField.nativeElement.focus(); // focusing the title field upon entry
            this.barcodeInputField.nativeElement.setSelectionRange(this.barcodeInputField.nativeElement.value.length, this.barcodeInputField.nativeElement.value.length); // setting the cursor to the end of the title field upon entry
        }, 10);
    }
    cancel() {
        // opening media cancel confirmation dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Cancel Media Edit",
                content: "Are you sure you would like to stop editing this media entry?",
                positive_action: "Yes",
                negative_action: "No"
                }
        }).subscribe(dialog => {
            if (dialog === 'confirm') {
                this.router.navigateByUrl(`/media/${this.#mediaID}`).then(); // navigate back to media's details page, if user clicks 'cancel' and 'yes'
            }
        });
    }
    deleteMedia() {
        // open delete dialog
        this.dialogService.open<DialogComponent>(DialogComponent, {
            data: {
                title: "Delete Media?",
                content: "Are you sure you want to permanently delete this media?",
                positive_action: "Confirm",
                negative_action: "Cancel"
            }
        }).subscribe(dialogRef => {
            // checking if 'yes' was clicked on dialog
            if (dialogRef === 'confirm') {
                // delete media
                this.mediaService.deleteMedia(this.#mediaID).subscribe({
                    next: () => {
                        this.snackBar.open(`Media '${this.media.title}' deleted`, 'Dismiss'); // display snack bar with media title of deletion
                        this.router.navigateByUrl('/media').then(); // navigate back to media view page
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
        // if form doesn't validate, then don't save updated media values
        if (!this.validate()) {
            return;
        }
        this.media = Media.assign(this.formGroup.value); // save updated form in media object
        let handleResult = {
            next: () => {
                this.router.navigateByUrl(`/media/${this.#mediaID}`).then(); // navigate back to media's details page if media was successfully updated
            },
            error: (e: HttpErrorResponse) => this.handleError(e)
        };
        this.media.id = this.#mediaID; // setting the media's id to this page's media id
        this.mediaService.updateMedia(this.media).subscribe(handleResult); // updating media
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
        // updating validator for ordinal based on new parent id value
        this.formGroup.controls['ordinal'].setValidators(validOrdinal(m.parent));
        this.formGroup.controls['ordinal'].updateValueAndValidity();
        setTimeout(() => {
            // setting the parent and lot object select fields
            this.parentField.setInputs(m.parent);
            this.lotField.setInputs(m.lot);
        }, 200);
    }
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

    // function for valid key presses, while in ordinal field to ensure no non-numeric characters can be entered in what is only a numeric allowed field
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

    // function to allow keyboard shortcuts when saving or leaving form on all field expect those that are object-select
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === "Enter") {
            if (event.altKey && event.ctrlKey) {
                this.deleteMedia(); // ctrl+alt+enter opens delete dialog
            } else if (event.ctrlKey) {
                if (this.validate()) {
                    this.saveUpdatedMedia(); // ctrl+enter simulates clicking the 'save' button
                }
            } else if (event.altKey) {
                this.cancel(); // alt+enter opens cancel dialog
            }
        }
    }

    // function to allow keyboard shortcuts when saving or leaving form on only object-select fields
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
        this.viewpoint.nativeElement.scrollTop = 0; // scroll to top of page in case page was navigated out of when user was not at top of page
    }
}
