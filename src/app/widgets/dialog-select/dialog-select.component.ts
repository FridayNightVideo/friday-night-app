import {Component, ElementRef, inject, ViewChild} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle
} from '@angular/material/dialog';
import {ObjectSelectComponent} from '@app/widgets/object-select/object-select.component';
import {FormControl, Validators} from '@angular/forms';
import {validObject} from '@app/helpers/validator.helper';

@Component({
    selector: 'app-dialog-select',
    templateUrl: './dialog-select.component.html',
    styleUrls: ['./dialog-select.component.scss'],
    imports: [
        MatButton,
        MatDialogActions,
        MatDialogClose,
        MatDialogContent,
        MatDialogTitle,
        ObjectSelectComponent
    ]
})
export class DialogSelectComponent {
    #dialogRef = inject(MatDialogRef<DialogSelectComponent>);
    protected data = inject(MAT_DIALOG_DATA);
    formControl: FormControl = new FormControl<any>('', [Validators.required, validObject()]);
    @ViewChild('confirm_button') private confirmButton!: MatButton;
    constructor() {}
    cancel() {
        this.#dialogRef.close('cancel');
    }
    confirm () {
        this.#dialogRef.close(this.formControl.value);
    }
    validate(): boolean {
        return this.formControl.valid;
    }
    setInput(input: any) {
        if (!input) {
            this.formControl.setValue(-1);
        } else if (typeof input === 'number') {
            if (input == -1) {
                this.formControl.setValue(-1);
            }
            else {
                this.formControl.setValue(input);
            }
        } else {
            this.formControl.setValue(input.id);
            if (this.validate()) {
                setTimeout(() => {
                    this.confirmButton.focus();
                }, 0);
            }
        }
  }
}
