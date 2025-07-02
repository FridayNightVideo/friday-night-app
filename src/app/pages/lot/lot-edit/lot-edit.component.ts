import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatHint, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgIf} from '@angular/common';
import {Lot} from '../../../models/lot.model';
import {DatePicker} from 'primeng/datepicker';
import {FloatLabel} from 'primeng/floatlabel';
import {validCost} from '../../../services/validator.service';
import {ActivatedRoute, Router} from '@angular/router';
import {DialogService} from '@devfu/common';
import {LotService} from '../../../services/lot.service';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {HttpErrorResponse} from '@angular/common/http';
import {ValidationError} from '../../../models/validation-error.model';
import moment from 'moment';

@Component({
  selector: 'app-lot-edit',
  templateUrl: './lot-edit.component.html',
  styleUrls: ['./lot-edit.component.scss'],
  imports: [
    FormsModule,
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
    MatSuffix,
    NavbarComponent,
    NgIf,
    ReactiveFormsModule,
    DatePicker,
    FloatLabel,
    MatHint
  ]
})
export class LotEditComponent  implements OnInit {
  lotID = 0;
  lot: Lot = new Lot();
  formGroup!: FormGroup;
  error: any;
  fieldErrors: { [field: string]: string } = {};
  editing: boolean = false;
  left_button: string = 'Back';
  right_button: string = 'Edit';
  date: Date = new Date();
  protected readonly minDate: Date = new Date(1500, 0, 1);
  protected readonly maxDate: Date = new Date(this.date.getFullYear()+1, this.date.getMonth(), this.date.getDate());
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  @ViewChild('back', {read: ElementRef}) back_button!: ElementRef<HTMLButtonElement>;
  @ViewChild(DatePicker) date_picker!: DatePicker;
  constructor(private route: ActivatedRoute, private router: Router, private lotService: LotService, private dialogService: DialogService) { }

  ngOnInit() {
    this.initFormGroup();
    this.route.params.subscribe(x => {
      this.lotID = +x['id'] || 0;
      if (this.lotID) {
        this.lotService.getLot(this.lotID).subscribe(l => {
          l.aquisition_date = moment(l.aquisition_date).toDate();
          this.lot = l;
          this.setFormGroup(this.lot);
        });
      }
      else {
        this.router.navigateByUrl('error/not-found').then();
      }
    });
  }

  initFormGroup() {
    let newLot = new Lot();
    this.formGroup = new FormGroup<any>({
      title: new FormControl(newLot.title, [Validators.required]),
      lot_description: new FormControl(newLot.lot_description),
      aquisition_date: new FormControl(newLot.aquisition_date),
      cost: new FormControl(newLot.cost, [validCost()])
    });
    setTimeout(() => {
      this.date_picker.inputStyle = {
        'min-width': '25em',
        'width': '20vw',
        'height': '3.5em',
        'font-size': '1em',
        'padding-left': '0.95em',
        'color': 'rgb(175, 175, 175)',
        'background-color': 'rgba(255, 255, 255, 0)',
        'border-color': 'rgb(215, 215, 215)'
      }
      this.back_button.nativeElement.focus();
    }, 5);
    this.formGroup.disable();
  }
  setFormGroup(l: Lot) {
    this.formGroup.reset({
      title: l.title,
      lot_description: l.lot_description,
      aquisition_date: l.aquisition_date,
      cost: l.cost
    });
  }
  customCounterFormatter(input: string, maxLength: number) {
    if (input == null) {
      return `${1000} characters remaining`;
    }
    else {
      return `${maxLength - input.length} characters remaining`;
    }
  }
  reset() {
    this.editing = false;
    this.left_button = 'Back';
    this.right_button = 'Edit';
    this.setFormGroup(this.lot);
    this.date_picker.inputStyle = {
      'min-width': '25em',
      'width': '20vw',
      'height': '3.5em',
      'font-size': '1em',
      'padding-left': '0.95em',
      'color': 'rgb(175, 175, 175)',
      'background-color': 'rgba(255, 255, 255, 0)',
      'border-color': 'rgb(215, 215, 215)'
    }
    this.formGroup.disable();
    this.back_button.nativeElement.focus();
  }
  cancel() {
    if (this.editing) {
      this.dialogService.open<DialogComponent>(DialogComponent, {
        data: {
          title: "Cancel Lot Edit",
          content: "Are you sure you would like to stop editing this lot entry?",
          positive_action: "Yes",
          negative_action: "No"
        }
      }).subscribe(dialog => {
        if (dialog === 'confirm') {
          this.reset();
        }
      })
    }
    else {
      this.router.navigateByUrl('/lot').then();
    }
  }
  edit() {
    if (this.editing) {
      if (!this.validate()) {
        return;
      }
      this.lot = Lot.assign(this.formGroup.value);
      let handleResult = {
        next: () => {
          this.reset();
        },
        error: (e: HttpErrorResponse) => this.handleError(e)
      };
      this.lot.id = this.lotID;
      this.lotService.updateLot(this.lot).subscribe(handleResult);
    }
    else {
      this.editing = true;
      this.formGroup.enable();
      this.left_button = 'Cancel';
      this.right_button = 'Save';
      this.date_picker.inputStyle = {
        'min-width': '25em',
        'width': '20vw',
        'height': '3.5em',
        'font-size': '1em',
        'padding-left': '0.95em',
        'background-color': 'rgba(255, 255, 255, 0)',
        'border-color': 'rgb(120, 120, 120)'
      }
      this.input.nativeElement.focus();
      this.input.nativeElement.setSelectionRange(this.input.nativeElement.value.length, this.input.nativeElement.value.length);
    }
  }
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
  validate():boolean {
    if (this.editing) {
      return this.formGroup.valid;
    }
    else {
      return true;
    }
  }
  ionViewWillLeave() {
    this.editing = false;
    this.left_button = 'Back';
    this.right_button = 'Edit';
    this.date_picker.inputStyle = {
      'min-width': '25em',
      'width': '20vw',
      'height': '3.5em',
      'font-size': '1em',
      'padding-left': '0.95em',
      'color': 'rgb(175, 175, 175)',
      'background-color': 'rgba(255, 255, 255, 0)',
      'border-color': 'rgb(215, 215, 215)'
    }
    this.formGroup.disable();
    this.back_button.nativeElement.focus();
  }
  ionViewWillEnter() {
    this.back_button.nativeElement.focus();
  }
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === "Enter") {
      if (event.altKey && event.ctrlKey) {
        this.cancel();
      } else if (event.ctrlKey) {
        if (this.validate()) {
          this.edit();
        }
      }
    }
  }
  addPlaceholder() {
    this.date_picker.placeholder = "Select Date...";
  }
  removePlaceholder() {
    this.date_picker.placeholder = "";
  }
}
