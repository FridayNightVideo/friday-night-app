import {Component, ElementRef, inject, ViewChild} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef, MatDialogTitle
} from "@angular/material/dialog";
import {MatButton} from "@angular/material/button";
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatFormField} from "@angular/material/form-field";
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
    ReactiveFormsModule,
    MatSelectModule
  ]
})
export class PrinterDialogComponent {
    protected searchControl: FormControl<string> = new FormControl<any>('');
    #dialogRef = inject(MatDialogRef<PrinterDialogComponent>);
    protected data = inject(MAT_DIALOG_DATA);
    protected searchControlSelect: FormControl<string> = new FormControl<any>(this.data.currentPrinter);
    @ViewChild('input') private endpointInput!: ElementRef<HTMLInputElement>;
    @ViewChild('button') private button!: ElementRef<HTMLButtonElement>;
    constructor() {}
    cancel() {
        this.#dialogRef.close('cancel');
    }
    delete() {
        this.#dialogRef.close('delete ' + this.searchControlSelect.value);
    }
    confirm() {
        this.#dialogRef.close(this.searchControlSelect.value);
    }
    handleKeyUp(event: KeyboardEvent) {
        if (event.key === 'Enter' && event.ctrlKey) {
            this.confirm();
        }
    }
}
