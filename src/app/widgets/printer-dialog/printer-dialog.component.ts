import {Component, ElementRef, inject, ViewChild} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef, MatDialogTitle
} from "@angular/material/dialog";
import {MatButton, MatIconButton} from "@angular/material/button";
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatFormField, MatSuffix} from "@angular/material/form-field";
import {MatIcon} from "@angular/material/icon";
import {MatInput} from "@angular/material/input";
import {MatSelectModule} from "@angular/material/select";

@Component({
  selector: 'app-printer-dialog',
  templateUrl: './printer-dialog.component.html',
  styleUrls: ['./printer-dialog.component.scss'],
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    FormsModule,
    MatFormField,
    MatIcon,
    MatIconButton,
    MatInput,
    MatSuffix,
    ReactiveFormsModule,
    MatSelectModule
  ]
})
export class PrinterDialogComponent {
    protected searchControl: FormControl<string> = new FormControl<any>('');
    #dialogRef = inject(MatDialogRef<PrinterDialogComponent>);
    protected data = inject(MAT_DIALOG_DATA);
    protected searchControlSelect: FormControl<string> = new FormControl<any>(this.data.currentEndpoint);
    @ViewChild('input') private endpointInput!: ElementRef<HTMLInputElement>;
    @ViewChild('button') private button!: ElementRef<HTMLButtonElement>;
    constructor() {}
    cancel() {
        if (this.data.apiEndpoints.length === 0) {
            this.#dialogRef.close('cancel');
        }
        else {
            this.#dialogRef.close('new');
        }
    }
    delete() {
        this.#dialogRef.close('delete ' + this.searchControlSelect.value);
    }
    confirm() {
        if (this.data.apiEndpoints.length === 0) {
            this.#dialogRef.close(this.searchControl.value);
        }
        else {
            this.#dialogRef.close(this.searchControlSelect.value);
        }
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === 'Enter' && event.ctrlKey) {
            this.confirm();
        }
    }
}
