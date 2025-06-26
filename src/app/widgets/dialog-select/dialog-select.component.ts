import {Component, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {ObjectSelectComponent} from '../object-select/object-select.component';
import {FormControl, Validators} from '@angular/forms';
import {validObject} from '../../services/validator.service';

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
  protected dialogRef = inject(MatDialogRef<DialogSelectComponent>);
  protected data = inject(MAT_DIALOG_DATA);
  formControl: FormControl = new FormControl<any>('', [Validators.required, validObject()]);
  constructor() { }
  cancel() {
    this.dialogRef.close('cancel');
  }
  confirm () {
    this.dialogRef.close(this.formControl.value);
  }
  validate(): boolean {
    return this.formControl.valid;
  }
  setInput(input: any) {
    // if (input && type === "barcode") {
    //   this.formGroup.controls['barcode'].setValue(input);
    // } else if (input && type === "media") {
    //   this.formGroup.controls['parent'].setValue(input);
    // } else if (input && type === "lot") {
    //   this.formGroup.controls['lot'].setValue(input);
    // }
    if (!input) {
      this.formControl.setValue(-1);
    } else if (typeof input === 'number') {
      if (input == -1) {
        this.formControl.setValue(-1);
      }
      else {
        this.formControl.setValue(input);
      }
    } else if (input) {
      this.formControl.setValue(input.id);
    }
  }
}
