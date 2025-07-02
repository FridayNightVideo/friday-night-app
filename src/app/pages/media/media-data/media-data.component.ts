import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  IonContent,
  IonHeader,
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Media} from '../../../models/media.model';
import {HttpErrorResponse} from '@angular/common/http';
import {Navigation, Router} from '@angular/router';
import {MediaService} from '../../../services/media.service';
import {LotService} from '../../../services/lot.service';
import {NgIf} from '@angular/common';
import {ObjectSelectComponent} from '../../../widgets/object-select/object-select.component';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {ValidationError} from '../../../models/validation-error.model';
import {MatSelectModule} from '@angular/material/select';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';
import {DialogService} from '@devfu/common';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {validObject} from '../../../services/validator.service';
import {DialogSelectComponent} from '../../../widgets/dialog-select/dialog-select.component';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-media-data',
  templateUrl: './media-data.component.html',
  styleUrls: ['./media-data.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    NavbarComponent,
    ReactiveFormsModule,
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
    NgIf,
    MatSelectModule,
    MatRadioGroup,
    MatRadioButton,
    ObjectSelectComponent,
  ]
})
export class MediaDataComponent implements OnInit {
  media: Media = new Media();
  formGroup!: FormGroup;
  // lots: Lot[] = [];
  // parents: Media[] = [];
  media_types: string[] = ['UHD', 'BD', 'DVD', 'Collection', 'Case'];
  entered_barcode: boolean = false;
  // @ViewChild(IonInput) input!: IonInput;
  // @ViewChild('title', { read: ElementRef<IonInput>}) input_title!: ElementRef<IonInput>;
  error: any;
  fieldErrors: { [field: string]: string } = {};
  currentLot: number = -1;
  currentParent: number = -1;
  currentMediaType: string = 'no type';
  clickedClear: boolean = false;
  current_navigation: Navigation | null = null;
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  // @ViewChild(ObjectSelectComponent) input!: ObjectSelectComponent;
  // @ViewChild('barcode') input_barcode!: ObjectSelectComponent;
  @ViewChild('parent') input_parent!: ObjectSelectComponent;
  @ViewChild('lot') input_lot!: ObjectSelectComponent;
  @ViewChild('title') input_title!: ElementRef<HTMLInputElement>;
  constructor(private snackBar:MatSnackBar, private mediaService: MediaService, private lotService: LotService, private router: Router, private dialogService: DialogService) { }
  ngOnInit() {
    this.initFormGroup();
    this.current_navigation = this.router.getCurrentNavigation();
    if (this.current_navigation != null) {
      this.formGroup.get('barcode')?.reset(this.current_navigation.extras.state?.['barcode']);
    }
    // this.dialogService.setType('Barcode');
    // console.log(this.dialogService.type);
    // this.lotService.getLots().subscribe(entries => {
    //   this.lots = entries;
    // })
    // this.mediaService.getParents().subscribe(media_entries => {
    //   this.parents = media_entries;
    // })
  }
  initFormGroup() {
    let newMedia = new Media();
    this.formGroup = new FormGroup<any>({
      barcode: new FormControl(newMedia.barcode),
      title: new FormControl(newMedia.title, [Validators.required]),
      parent: new FormControl(newMedia.parent, [validObject()]),
      lot: new FormControl(newMedia.lot, [validObject()]),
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
    // this.input_barcode.setInputs(m.barcode);
    setTimeout(() => {
      this.input_parent.setInputs(m.parent);
      this.input_lot.setInputs(m.lot);
    }, 200)
    // if (this.entered_barcode) {
    //
    // }
  }
  findBarcode() {
    let input_barcode: string = this.formGroup.controls['barcode'].value.trim();
    if (input_barcode === '') {
      this.resetForm();
      if (this.currentLot != -1) {
        this.formGroup.controls['lot'].setValue(this.currentLot);
        setTimeout(() => {
          this.input_lot.setInputs(this.currentLot);
        }, 200)
      }
      if (this.currentParent != -1) {
        this.formGroup.controls['parent'].setValue(this.currentParent);
        setTimeout(() => {
          this.input_parent.setInputs(this.currentParent);
        }, 200)
      }
      if (this.currentMediaType !== 'no type') {
        this.formGroup.controls['media_type'].setValue(this.currentMediaType);
      }
      this.entered_barcode = true;
      setTimeout(() => {
        this.input_parent.setInputs(0);
        this.input_lot.setInputs(0);
      }, 200)
      setTimeout(() => {
        this.input_title.nativeElement.focus();
      }, 50)
    }
    else {
      this.mediaService.checkForBarcode(input_barcode).subscribe(m => {
        if (m.length == 1) {
          this.media = m[0];
          if (this.media.id == 0) {
            if (this.currentParent != -1) {
              this.media.parent = this.currentParent;
            }
            if (this.currentMediaType !== 'no type') {
              this.media.media_type = this.currentMediaType;
            }
          }
          else {
            this.currentParent = -1;
            this.currentMediaType = 'no type';
          }
          if (this.currentLot != -1) {
            this.media.lot = this.currentLot;
          }
          // console.log(this.media);
          this.setFormGroup(this.media);
          this.entered_barcode = true;
          setTimeout(() => {
            this.input_title.nativeElement.focus();
          }, 50)
        }
        else {
          this.dialogService.open<DialogSelectComponent>(DialogSelectComponent, {
            data: {
              title: "Media Selection",
              content: m,
              positive_action: "Confirm",
              negative_action: "Cancel"
            }
          }).subscribe(dialog => {
            if (typeof dialog === 'number') {
              for (let a = 0; a < m.length; a++) {
                if (m[a].id == dialog) {
                  this.media = m[a];
                  break;
                }
              }
              this.currentParent = -1;
              this.currentMediaType = 'no type';
              if (this.currentLot != -1) {
                this.media.lot = this.currentLot;
              }
              this.setFormGroup(this.media);
              this.entered_barcode = true;
              setTimeout(() => {
                this.input_title.nativeElement.focus();
              }, 50)
            }
          });
          // this.dialogService.openBarcodeDialog();
        }
        // console.log('barcode found');
        // this.media = m;
        // // console.log(this.media);
        // this.setFormGroup(this.media);
      })
    }
  }
  cancel() {
    if (this.entered_barcode) {
      this.dialogService.open<DialogComponent>(DialogComponent, {
        data: {
          title: "Cancel Media",
          content: "Are you sure you would like to cancel this media entry?",
          positive_action: "Yes",
          negative_action: "No"
        }
      }).subscribe(dialog => {
        if (dialog === 'confirm') {
          this.router.navigateByUrl('/media').then();
        }
      });
    }
    else {
      this.dialogService.open<DialogComponent>(DialogComponent, {
        data: {
          title: "Cancel Barcode",
          content: "Are you sure you would like to cancel this barcode entry?",
          positive_action: "Yes",
          negative_action: "No"
        }
      }).subscribe(dialog => {
        if (dialog === 'confirm') {
          this.router.navigateByUrl('/media').then();
        }
      })
    }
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
    setTimeout(() => {
      this.snackBar.open(`Media '${this.media.title}' saved`, 'Dismiss');
    }, 200);
  }
  saveCurrent() {
    this.save();
    this.currentLot = -1;
    this.currentParent = -1;
    this.currentMediaType = 'no type';
    this.router.navigateByUrl('/media').then();
  }
  saveAndNew() {
    this.save();
    this.currentLot = this.media.lot;
    this.currentParent = this.media.parent;
    this.currentMediaType = this.media.media_type;
    this.resetForm();
    this.entered_barcode = false;
    // this.dialogService.setType('Barcode');
    // this.lotService.getLots().subscribe(entries => {
    //   this.lots = entries;
    // })
    // this.mediaService.getParents().subscribe(media_entries => {
    //   this.parents = media_entries;
    // })
    setTimeout(() => {
      this.input.nativeElement.focus();
    }, 100)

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
    // this.input_barcode.setInputs(newMedia.barcode);
    if (this.entered_barcode) {
      this.input_parent.setInputs(newMedia.parent);
      this.input_lot.setInputs(newMedia.lot);
    }
  }
  clearPage() {
    this.resetForm();
    setTimeout(() => {
      this.input_title.nativeElement.focus();
    }, 50)
  }
  // back() {
  //   this.router.navigateByUrl('/media').then();
  // }
  backToBarcode() {
    this.entered_barcode = false;
    // this.dialogService.setType('Barcode');
    setTimeout(() => {
      this.input.nativeElement.focus();
    }, 100)
  }
  // uncheckT() {
  //   if (this.formGroup.controls['is_working'].value === 'true') {
  //     this.formGroup.controls['is_working'].setValue('');
  //   }
  // }
  // uncheckF() {
  //   if (this.formGroup.controls['is_working'].value === 'false') {
  //     this.formGroup.controls['is_working'].setValue('');
  //   }
  // }
  ionViewWillEnter() {
    // this.lotService.getLots().subscribe(entries => {
    //   this.lots = entries;
    // })
    // this.mediaService.getParents().subscribe(media_entries => {
    //   this.parents = media_entries;
    // })
    // this.dialogService.setType('Barcode');
    this.currentLot = -1;
    this.currentParent = -1;
    this.currentMediaType = 'no type';
    setTimeout(() => {
      this.input.nativeElement.focus();
    }, 50)
  }
  ionViewWillLeave() {
    // this.currentParent = -1;
    // this.currentLot = -1;
    this.resetForm();
    this.entered_barcode = false;
    this.current_navigation = null;
    // this.dialogService.setType('Barcode');
  }

  handleKeyUp(event: KeyboardEvent) {
    // if (!this.clickedClear) {
    //   if (event.key === "Enter") {
    //     if (event.altKey && event.ctrlKey) {
    //       console.log('cancel');
    //     } else if (event.ctrlKey) {
    //       if (!this.entered_barcode) {
    //         this.findBarcode();
    //       }
    //       else {
    //         if (this.validate()) {
    //           console.log('save');
    //         }
    //       }
    //     } else if (event.altKey) {
    //       if (this.entered_barcode) {
    //         if (this.validate()) {
    //           console.log('save and new');
    //         }
    //       }
    //     }
    //   }
    // }
    // this.clickedClear = false;
    if (event.key === "Enter") {
      if (event.altKey && event.ctrlKey) {
        this.cancel();
      } else if (event.ctrlKey) {
        if (!this.entered_barcode) {
          this.findBarcode();
        }
        else {
          if (this.validate()) {
            this.saveCurrent();
          }
        }
      } else if (event.altKey) {
        if (this.entered_barcode) {
          if (this.validate()) {
            this.saveAndNew();
          }
        }
      }
    }
    // if (event.key === "Enter") {
    //   if (event.ctrlKey && event.altKey) {
    //     console.log('cancel');
    //   }
    //   // if (!this.entered_barcode) {
    //   //   this.findBarcode();
    //   // }
    //   // else {
    //   //   if (this.validate()) {
    //   //     console.log('save');
    //   //   }
    //   // }
    // }
  }
  // handleEnterRadioSelectT(event: KeyboardEvent) {
  //   if (event.key === "Enter") {
  //     this.uncheckT();
  //   }
  // }
  // handleEnterRadioSelectF(event: KeyboardEvent) {
  //   if (event.key === "Enter") {
  //     this.uncheckF();
  //   }
  // }
  handleKeyDown(event: KeyboardEvent) {
    let allowed_press = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Enter"];
    if (allowed_press.includes(event.key)) {
      return true;
    }
    else {
      return /^[0-9]*$/.test(event.key);
    }
  }

  // handleChange(event: Event) {
  //   console.log(event);
  // }

  setInput(input: any, type: string) {
    // if (input && type === "barcode") {
    //   this.formGroup.controls['barcode'].setValue(input);
    // } else if (input && type === "media") {
    //   this.formGroup.controls['parent'].setValue(input);
    // } else if (input && type === "lot") {
    //   this.formGroup.controls['lot'].setValue(input);
    // }
    if (!input) {
      if (type === 'media') {
        this.formGroup.controls['parent'].setValue(0);
      }
      else if (type === 'lot') {
        this.formGroup.controls['lot'].setValue(0);
      }
    } else if (typeof input === 'number') {
      if (type === 'media') {
        if (input == -1) {
          this.formGroup.controls['parent'].setValue(-1);
        }
        else {
          this.formGroup.controls['parent'].setValue(input);
        }
      } else if (type === 'lot') {
        if (input == -1) {
          this.formGroup.controls['lot'].setValue(-1);
        }
        else {
          this.formGroup.controls['lot'].setValue(input);
        }
      }
    } else if (input && type === "media") {
      this.formGroup.controls['parent'].setValue(input.id);
    } else if (input && type === "lot") {
      this.formGroup.controls['lot'].setValue(input.id);
    }
  }
  handleKeyEntry(key: string) {
    if (key === 'cancel') {
      this.cancel();
    } else if (this.validate()) {
      if (key === 'save') {
        this.saveCurrent();
      } else if (key === 'save and new') {
        this.saveAndNew();
      }
    }
  }
  // clear(field:string, event: KeyboardEvent | MouseEvent) {
  //   // if (event.detail == 0) {
  //   //   this.clickedClear = true;
  //   // }
  //   this.formGroup.get(field)?.setValue('');
  // }
}
