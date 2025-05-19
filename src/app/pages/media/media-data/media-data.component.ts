import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput, IonLabel, IonRadio, IonRadioGroup,
  IonRow, IonSelect, IonSelectOption, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Media} from '../../../models/media.model';
import {HttpErrorResponse} from '@angular/common/http';
import {Router} from '@angular/router';
import {Lot} from '../../../models/lot.model';
import {MediaService} from '../../../services/media.service';
import {LotService} from '../../../services/lot.service';
import {NgForOf} from '@angular/common';
import {ObjectSelectComponent} from '../../../widgets/object-select/object-select.component';

@Component({
  selector: 'app-media-data',
  templateUrl: './media-data.component.html',
  styleUrls: ['./media-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonInput,
    NavbarComponent,
    IonButton,
    IonButtons,
    IonCol,
    IonGrid,
    IonRow,
    IonToolbar,
    ReactiveFormsModule,
    IonSelect,
    IonSelectOption,
    IonLabel,
    IonRadioGroup,
    IonRadio,
    NgForOf,
    ObjectSelectComponent
  ]
})
export class MediaDataComponent implements OnInit {
  media: Media = new Media();
  formGroup!: FormGroup;
  lots: Lot[] = [];
  parents: Media[] = [];
  entered_barcode: boolean = false;
  @ViewChild(IonInput) input!: IonInput;
  @ViewChild('title', { read: ElementRef<IonInput>}) input_title!: ElementRef<IonInput>;
  constructor(private mediaService: MediaService, private lotService: LotService, private router: Router) { }
  ngOnInit() {
    this.initFormGroup();
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
    })
    this.mediaService.getParents().subscribe(media_entries => {
      this.parents = media_entries;
    })
  }
  initFormGroup() {
    let newMedia = new Media();
    this.formGroup = new FormGroup<any>({
      barcode: new FormControl(newMedia.barcode),
      title: new FormControl(newMedia.title, [Validators.required]),
      parent: new FormControl(newMedia.parent),
      lot: new FormControl(newMedia.lot),
      media_type: new FormControl(newMedia.media_type, [Validators.required]),
      media_condition: new FormControl(newMedia.media_condition, [Validators.required]),
      ordinal: new FormControl(newMedia.ordinal),
      quantity: new FormControl(newMedia.quantity, [Validators.required]),
      is_working: new FormControl(newMedia.is_working, [Validators.required])
    });
  }
  setFormGroup(m: Media) {
    this.formGroup.reset({
      barcode: m.barcode,
      title: m.title,
      parent: m.parent,
      lot: m.lot,
      media_type: m.media_type,
      media_condition: m.media_condition,
      ordinal: m.ordinal,
      quantity: m.quantity,
      is_working: m.is_working
    });
  }
  findBarcode() {
    if (this.formGroup.controls['barcode'].value === '') {
      this.resetForm();
    }
    else {
      this.mediaService.checkForBarcode(this.formGroup.controls['barcode'].value).subscribe(m => {
        this.media = m;
        this.setFormGroup(this.media);
      })
    }
    this.entered_barcode = true;
    setTimeout(() => {
      this.input_title.nativeElement.setFocus().then();
    }, 50)
  }
  save() {
    if (!this.validate()) {
      return;
    }
    this.media = Media.assign(this.formGroup.value);
    let handleResult = {
      error: (e: HttpErrorResponse) => this.handleError(e)
    };
    this.mediaService.createMedia(this.media).subscribe(handleResult);
  }
  saveCurrent() {
    this.save();
    this.router.navigateByUrl('/media').then();
  }
  saveAndNew() {
    this.save();
    this.resetForm();
    this.entered_barcode = false;
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
    })
    this.mediaService.getParents().subscribe(media_entries => {
      this.parents = media_entries;
    })
    setTimeout(() => {
      this.input.setFocus().then();
    }, 100)
  }
  handleError(error: HttpErrorResponse): void {
    console.log(error);
  }
  validate(): boolean {
    return this.formGroup.valid;
  }
  resetForm() {
    let newMedia = new Media();
    this.formGroup.reset({
      barcode: newMedia.barcode,
      title: newMedia.title,
      parent: newMedia.parent,
      lot: newMedia.lot,
      media_type: newMedia.media_type,
      media_condition: newMedia.media_condition,
      ordinal: newMedia.ordinal,
      quantity: newMedia.quantity,
      is_working: newMedia.is_working
    });
  }
  clearPage() {
    this.resetForm();
    setTimeout(() => {
      this.input_title.nativeElement.setFocus().then();
    }, 50)
  }
  back() {
    this.router.navigateByUrl('/media').then();
  }
  backToBarcode() {
    this.entered_barcode = false;
    setTimeout(() => {
      this.input.setFocus().then();
    }, 100)
  }
  ionViewWillEnter() {
    this.lotService.getLots().subscribe(entries => {
      this.lots = entries;
    })
    this.mediaService.getParents().subscribe(media_entries => {
      this.parents = media_entries;
    })
    setTimeout(() => {
      this.input.setFocus().then();
    }, 50)
  }
  ionViewWillLeave() {
    this.resetForm();
    this.entered_barcode = false;
  }

  handleKeyUp(event: KeyboardEvent) {
    if (event.key === "Enter") {
      this.findBarcode();
    }
  }
}
