import {Component, inject, OnInit} from '@angular/core';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {LotService} from '../../services/lot.service';
import {Router} from '@angular/router';
import {DialogService} from '../../services/dialog.service';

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
  readonly dialogRef = inject(MatDialogRef<DialogComponent>);
  constructor(private router: Router, protected dialogService: DialogService) {}
  back() {
    if (this.dialogService.type === 'Lot') {
      this.router.navigateByUrl('/lot').then();
    }
    else {
      this.router.navigateByUrl('/media').then();
    }
  }
}
