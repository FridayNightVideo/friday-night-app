import {Component, OnInit, ViewChild} from '@angular/core';
import {
  IonButton, IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonRow, IonSearchbar,
  IonTextarea, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {validCost} from '../../../services/validator.service';
//import {LotService} from '../services/lot-service.service';
import {Router} from '@angular/router';
import {Lot} from '../../../models/lot.model';
import {HttpErrorResponse} from '@angular/common/http';
import {LotService} from '../../../services/lot.service';

@Component({
  selector: 'app-lot-data',
  templateUrl: './lot-data.component.html',
  styleUrls: ['./lot-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonInput,
    NavbarComponent,
    IonGrid,
    IonRow,
    IonCol,
    IonTextarea,
    IonButton,
    IonButtons,
    IonToolbar,
    ReactiveFormsModule
  ]
})
export class LotDataComponent implements OnInit {
  lot: Lot = new Lot();
  formGroup!: FormGroup;
  @ViewChild(IonInput) input!: IonInput;
  constructor(private lotService: LotService, protected router: Router) {}
  ngOnInit() {
    this.initFormGroup();
  }
  initFormGroup() {
    let newLot = new Lot();
    this.formGroup = new FormGroup<any>({
      title: new FormControl(newLot.title, [Validators.required]),
      lot_description: new FormControl(newLot.lot_description, [Validators.required]),
      aquisition_date: new FormControl(newLot.aquisition_date, [Validators.required]),
      cost: new FormControl(newLot.cost, [Validators.required, validCost()])
    });
  }
  /*lotForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    cost: new FormControl('', [Validators.required, validCost()]),
    aquisition_date: new FormControl('', [Validators.required])
  })*/
  customCounterFormatter(inputLength: number, maxLength: number) {
    return `${maxLength - inputLength} characters remaining`;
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
  handleError(error: HttpErrorResponse): void {
    console.log(error);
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
  back() {
    this.router.navigateByUrl('/lot').then();
  }
  clearPage() {
    this.resetForm();
    setTimeout(() => {
      this.input.setFocus().then();
    }, 50)
  }
  /*ionViewWillLeave() {
    this.resetForm();
  }*/
  ionViewWillEnter() {
    setTimeout(() => {
      this.input.setFocus().then();
    }, 50)
    this.resetForm();
  }
}
