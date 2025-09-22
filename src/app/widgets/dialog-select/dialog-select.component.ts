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
import {MatCard, MatCardAvatar, MatCardHeader, MatCardSubtitle, MatCardTitle} from "@angular/material/card";
import {MatIcon} from "@angular/material/icon";
import {MediaView} from "@app/models/media-view.model";
import {Media} from "@app/models/media.model";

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
        MatCard,
        MatCardAvatar,
        MatCardHeader,
        MatCardSubtitle,
        MatCardTitle,
        MatIcon
    ]
})
export class DialogSelectComponent {
    #dialogRef = inject(MatDialogRef<DialogSelectComponent>);
    protected data = inject(MAT_DIALOG_DATA);
    constructor() {}
    cancel() {
        this.#dialogRef.close('cancel');
    }
    addNew() {
        this.#dialogRef.close('new');
    }
    selectMedia(media: Media) {
        this.#dialogRef.close(media);
    }
    protected readonly MediaView = MediaView;
}
