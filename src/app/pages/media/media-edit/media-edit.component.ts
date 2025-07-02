import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {MediaService} from '../../../services/media.service';
import {Media} from '../../../models/media.model';
import {DialogService} from '@devfu/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardHeader} from '@angular/material/card';
import {MatError, MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput, MatLabel} from '@angular/material/input';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';
import {MatSelectModule} from '@angular/material/select';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgIf} from '@angular/common';
import {ObjectSelectComponent} from '../../../widgets/object-select/object-select.component';
import {HttpErrorResponse} from '@angular/common/http';
import {ValidationError} from '../../../models/validation-error.model';
import {DialogComponent} from '../../../widgets/dialog/dialog.component';
import {validObject} from '../../../services/validator.service';

@Component({
  selector: 'app-media-edit',
  templateUrl: './media-edit.component.html',
  styleUrls: ['./media-edit.component.scss'],
  imports: [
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
    MatRadioButton,
    MatRadioGroup,
    MatSelectModule,
    MatSuffix,
    NavbarComponent,
    NgIf,
    ObjectSelectComponent,
    ReactiveFormsModule
  ]
})
export class MediaEditComponent  implements OnInit {
  mediaID = 0;
  media: Media = new Media();
  formGroup!: FormGroup;
  media_types: string[] = ['UHD', 'BD', 'DVD', 'Collection', 'Case'];
  error: any;
  fieldErrors: { [field: string]: string } = {};
  editing: boolean = false;
  left_button: string = 'Back';
  right_button: string = 'Edit';
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;
  @ViewChild('back', {read: ElementRef}) back_button!: ElementRef<HTMLButtonElement>;
  @ViewChild('parent') input_parent!: ObjectSelectComponent;
  @ViewChild('lot') input_lot!: ObjectSelectComponent;

  constructor(private route: ActivatedRoute, private router: Router, private mediaService: MediaService, private dialogService: DialogService) { }

  ngOnInit() {
    this.initFormGroup();
    this.route.params.subscribe(x => {
      this.mediaID = +x['id'] || 0;
      if (this.mediaID) {
        this.mediaService.getMedia(this.mediaID).subscribe(m => {
          this.media = m;
          this.setFormGroup(this.media);
        });
      }
      else {
        this.router.navigateByUrl('error/not-found').then();
      }
    });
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
      // barcode: new FormControl({value: newMedia.barcode, disabled: true}),
      // title: new FormControl({value: newMedia.title, disabled: true}, [Validators.required]),
      // parent: new FormControl({value: newMedia.parent, disabled: true}),
      // lot: new FormControl({value: newMedia.lot, disabled: true}),
      // media_type: new FormControl({value: newMedia.media_type, disabled: true}, [Validators.required]),
      // media_condition: new FormControl({value: newMedia.media_condition, disabled: true}, [Validators.required]),
      // ordinal: new FormControl({value: newMedia.ordinal, disabled:true}),
      // quantity: new FormControl({value: newMedia.quantity, disabled: true}, [Validators.required]),
      // is_working: new FormControl({value: newMedia.is_working, disabled: true}, [Validators.required])
    });
    this.formGroup.disable();
    setTimeout(() => {
      this.back_button.nativeElement.focus();
    }, 10);
  }
  reset() {
    this.editing = false;
    this.left_button = 'Back';
    this.right_button = 'Edit';
    this.setFormGroup(this.media);
    this.formGroup.disable();
    this.input_parent.disable();
    this.input_lot.disable();
    this.back_button.nativeElement.focus();
  }
  cancel() {
    if (this.editing) {
      this.dialogService.open<DialogComponent>(DialogComponent, {
        data: {
          title: "Cancel Media Edit",
          content: "Are you sure you would like to stop editing this media entry?",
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
      this.router.navigateByUrl('/media').then();
    }
  }
  edit() {
    if (this.editing) {
      if (!this.validate()) {
        return;
      }
      this.media = Media.assign(this.formGroup.value);
      let handleResult = {
        next: () => {
          this.reset();
          this.input_parent.refresh();
        },
        error: (e: HttpErrorResponse) => this.handleError(e)
      };
      this.media.id = this.mediaID;
      this.mediaService.updateMedia(this.media).subscribe(handleResult);
    }
    else {
      this.editing = true;
      this.formGroup.enable();
      this.input_parent.enable();
      this.input_lot.enable();
      this.left_button = 'Cancel';
      this.right_button = 'Save';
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
  setInput(input: any, type: string) {
    // if (input && type === "barcode") {
    //   this.formGroup.controls['barcode'].setValue(input);
    // } else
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
  handleKeyDown(event: KeyboardEvent) {
    let allowed_press = ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight"];
    if (allowed_press.includes(event.key)) {
      return true;
    }
    else {
      return /^[0-9]*$/.test(event.key);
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
    this.formGroup.disable();
    this.input_parent.disable();
    this.input_lot.disable();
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
  handleKeyEntry(key: string) {
    if (key === 'cancel') {
      this.cancel();
    } else if (this.validate()) {
      if (key === 'save') {
        this.edit();
      }
    }
  }
}
