import {Component, inject} from '@angular/core';
import {
    MAT_DIALOG_DATA,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle
} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';

@Component({
    selector: 'app-dialog',
    templateUrl: './dialog.component.html',
    styleUrls: ['./dialog.component.scss'],
    imports: [
        MatDialogContent,
        MatDialogActions,
        MatDialogTitle,
        MatDialogClose,
        MatButtonModule
    ]
})
export class DialogComponent {
    #dialogRef = inject(MatDialogRef<DialogComponent>);
    protected data = inject(MAT_DIALOG_DATA);
    constructor() {}
    cancel() {
        this.#dialogRef.close('cancel');
    }
    confirm () {
        this.#dialogRef.close('confirm');
    }
}
