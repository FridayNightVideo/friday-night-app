import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import {
  IonContent,
  IonHeader,
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {validCost} from '../../../services/validator.service';
import {Router} from '@angular/router';
import {Lot} from '../../../models/lot.model';
import {HttpErrorResponse} from '@angular/common/http';
import {LotService} from '../../../services/lot.service';
import {ValidationError} from '../../../models/validation-error.model';
import {MatInput} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {NgIf} from '@angular/common';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatButton, MatIconButton} from '@angular/material/button';
import {min} from 'rxjs';
import {DatePicker} from 'primeng/datepicker';
import {MatDialog} from '@angular/material/dialog';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {DialogService} from '@devfu/common';

@Component({
  selector: 'app-lot-data',
  templateUrl: './lot-data.component.html',
  styleUrls: ['./lot-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    NavbarComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInput,
    NgIf,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatIcon,
    MatIconButton,
    MatButton,
    DatePicker
  ]
})
export class LotDataComponent implements OnInit {
  lot: Lot = new Lot();
  formGroup!: FormGroup;
  // formGroup2: FormGroup = new FormGroup<any>({
  //   date: new FormControl(null)
  // })
  date: Date = new Date();
  // protected readonly minDate: Date = new Date(1500, 0, 1);
  // protected readonly maxDate: Date = new Date(this.date.getFullYear()+1, this.date.getMonth(), this.date.getDate());
  error: any;
  fieldErrors: { [field: string]: string } = {};
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  //@ViewChild(IonInput) input!: IonInput;
  readonly dialog: MatDialog = inject(MatDialog);
  constructor(private lotService: LotService, protected router: Router, private dialogService: DialogService) {}
  ngOnInit() {
    this.initFormGroup();
  }
  initFormGroup() {
    let newLot = new Lot();
    this.formGroup = new FormGroup<any>({
      title: new FormControl(newLot.title, [Validators.required]),
      lot_description: new FormControl(newLot.lot_description),
      aquisition_date: new FormControl(newLot.aquisition_date),
      cost: new FormControl(newLot.cost, [validCost()])
    });
  }
  /*lotForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    cost: new FormControl('', [Validators.required, validCost()]),
    aquisition_date: new FormControl('', [Validators.required])
  })*/
  customCounterFormatter(input: string, maxLength: number) {
    if (input == null) {
      return `${1000} characters remaining`;
    }
    else {
      return `${maxLength - input.length} characters remaining`;
    }
  }
  cancel() {
    this.dialogService.open<DialogComponent>(DialogComponent, {
      data: {
        title: "Cancel Lot",
        content: "Are you sure you would like to cancel this lot entry?",
        positive_action: "Yes",
        negative_action: "No"
      }
    }).subscribe(dialog => {
      if (dialog === 'confirm') {
        this.router.navigateByUrl('/lot').then();
      }
    })
  }
  save() {
    if (!this.validate()) {
      return;
    }
    this.lot = Lot.assign(this.formGroup.value);
    let handleResult = {
      error: (e: HttpErrorResponse) => this.handleError(e)
    };
    this.lotService.createLot(this.lot).subscribe(handleResult);
  }
  saveCurrent() {
    this.save();
    this.router.navigateByUrl('/lot').then();
  }
  // handleError(error: HttpErrorResponse): void {
  //   console.log(error);
  // }
  handleError(error: HttpErrorResponse): void {
    let ve: ValidationError = error.error;
    if (!ve?.message) {
      this.error = `Error saving data (${error.status})`;
      return;
    }

    this.error = ve.message;

    let keys = Object.keys(ve.validation_errors);
    if (!keys) return;

    this.error += '. ' + Object.keys(ve.validation_errors).map(k => `${k}: ${ve.validation_errors[k]}`).join(',');

    for (let k of keys) {
      let fc = this.formGroup.get(k);
      if (!fc) continue;
      fc.setErrors({'invalid': ve.validation_errors[k].join(',')});
      this.fieldErrors[k] = ve.validation_errors[k].join(',');
    }
  }
  saveAndNew() {
    this.save();
    this.clearPage();
  }
  /*onSubmit() {
    this.lot_api.saveLot(this.formGroup).subscribe((response) => {console.log(response)});
    this.resetForm();
  }
  submitNew() {
    this.onSubmit();
    this.router.navigateByUrl('/dashboard').then();
  }*/
  resetForm(){
    this.formGroup.reset({
      title: '', description: '', cost: '', aquisition_date: ''
    });
  }
  validate(): boolean {
    return this.formGroup.valid;
  }
  // openDialog() {
  //   this.dialog.open(DialogComponent, {});
  // }
  clearPage() {
    // console.log(this.formGroup.get('aquisition_date')?.value);
    this.resetForm();
    setTimeout(() => {
      this.input.nativeElement.focus();
    }, 50)
  }
  /*ionViewWillLeave() {
    this.resetForm();
  }*/
  ionViewWillEnter() {
    setTimeout(() => {
      this.input.nativeElement.focus();
    }, 50)
    this.resetForm();
  }

  protected readonly min = min;
}
