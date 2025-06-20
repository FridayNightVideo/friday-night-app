import {inject, Injectable} from '@angular/core';
import {DialogComponent} from '../widgets/dialog/dialog.component';
import {MatDialog} from '@angular/material/dialog';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  readonly dialog: MatDialog = inject(MatDialog);
  type: string = '';
  constructor() {}
  openDialog() {
    this.dialog.open(DialogComponent, {});
  }
  setType(type: string) {
    this.type = type;
  }
  openBarcodeDialog() {
    this.dialog.open(DialogComponent, {});
  }
}
