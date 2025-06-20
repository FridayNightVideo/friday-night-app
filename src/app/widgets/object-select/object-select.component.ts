import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  Type,
  ViewChild
} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MultiService} from '../../services/multi.service';
import {editComponentFactory} from '../../helpers/edit-component.factory';
import {DialogService} from '@devfu/common';
import {MatAutocomplete, MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {MatIconButton} from '@angular/material/button';
import {MatFormField, MatInput, MatSuffix, MatError, MatLabel} from '@angular/material/input';
import {NgForOf, NgIf} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {Media} from '../../models/media.model';
import {Lot} from '../../models/lot.model';


@Component({
    selector: 'app-object-select',
    templateUrl: './object-select.component.html',
    styleUrls: ['./object-select.component.scss'],
  imports: [
    MatFormField,
    ReactiveFormsModule,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatOption,
    MatIcon,
    MatSuffix,
    MatIconButton,
    MatInput,
    NgIf,
    NgForOf,
    MatError,
    MatLabel
  ],
})
export class ObjectSelectComponent implements OnInit {
    @Input() value: number | string = '';
    @Output() valueChange = new EventEmitter<number>();
    @Input() object: any;
    @Output() objectChange = new EventEmitter<any>();

    @Input() label: string = 'Select';
    @Input() objectType: string = '';
    @Input() displayFn!: Function;
    @Input() displayField!: string;
    @Input() error!: string;

    @Input() enableNew: boolean = false;

    selectObjects: any[] = [];
    shownObjects: any[] = [...this.selectObjects];
    formControl: FormControl = new FormControl<string | Lot>('');
    @ViewChild('input') input!: ElementRef<HTMLInputElement>;

    constructor(protected multiService: MultiService, private dialogService: DialogService) {
        // this.formControl.valueChanges.subscribe( v => {
        //     if (typeof v === 'string') {
        //         this.updateFilter(v);
        //     } else {
        //         this.valueChange.emit(v?.id);
        //         this.objectChange.emit(v);
        //         this.object = v;
        //     }
        // });
    }

    ngOnInit() {
        this.multiService.get(this.objectType).subscribe( objects => {
            this.selectObjects = objects;
            this.shownObjects = this.selectObjects;
            if (this.value) {
                let o = objects.find((v,i,a) => { return v?.id === this.value});
                this.formControl.setValue(o);
            }
        });
        this.formControl.valueChanges.subscribe(value => this.processFormControlChanges(value));
    }

    displayText(obj: any): string {
        if (!obj) return '';

        if (this.displayFn && this.displayFn instanceof Function) {
            return this.displayFn(obj);
        }

        if (this.displayField) {
            return obj[this.displayField];
        }

        for(let v of Object.values(obj)) {
            if (typeof(v) === 'string') {
                return v
            }
        }

        return Object.values(obj).toString();
    }

    displayValue(obj: any): string {
      if (this.displayField) {
        return obj[this.displayField];
      }
      return '';
    }

    createNew() {
        let component = editComponentFactory(this.objectType);
        this.dialogService.open<typeof component>(component, {}).subscribe((x: any) => {
            this.selectObjects.push(x);
            this.formControl.setValue(x);
        });
    }

    processFormControlChanges(v: string | any) {
      // console.log('processFormControlChanges');
      // console.log(v);
      if (typeof v === 'string') {
        this.updateFilter(v);
        this.objectChange.emit(v);
      }
      if (typeof (v) === 'object') {
        if (v) {
          let new_v: string = v.title
          if (this.objectType === 'barcode') {
            new_v = v.barcode;
          }
          this.updateFilter(new_v);
          this.objectChange.emit(new_v);
        }
      }
      // console.log(this.formControl.value);
    }

    private updateFilter(search: string) {
      // if (!search) {
      //   this.shownObjects = this.selectObjects;
      //   return;
      // }
      const filter = search.toLowerCase().trim().split(" ").join("");
      this.shownObjects = this.selectObjects.filter(
        o => {
          if (this.displayField === 'barcode') {
            return o.barcode.toLowerCase().trim().split(" ").join("").includes(filter);
          }
          else {
            return o.title.toLowerCase().trim().split(" ").join("").includes(filter);
          }
        }
      );
    }

    focus() {
      this.input.nativeElement.focus();
    }

    setInputs(input: string) {
      // console.log(input);
      if (input) {
        // console.log(input);
        for (let i= 0; i < this.selectObjects.length; i++) {
          if (this.objectType === 'lot') {
            if (this.selectObjects[i].title === input) {
              this.formControl.reset(i);
              break;
            }
          } else if (this.objectType === 'media') {
            if (this.selectObjects[i].title === input) {
              this.formControl.reset(i);
              break;
            }
          }
        }
        // this.formControl.reset(input);
        // console.log(this.formControl.value);
        // this.input.nativeElement.value = input;
        // this.processFormControlChanges(input)
      }
      else if (input === '') {
        // console.log('no input');
        this.formControl.reset();
        // console.log(this.formControl.value);
      }
    }

    // private updateFilter(search: string = '') {
    //     const filters = search.toLowerCase().split(' ');
    //
    //     this.shownObjects = this.selectObjects.filter(
    //         o => {
    //             for(let f of filters) {
    //                 if (this.displayText(o).toLowerCase().indexOf(f) === -1) {
    //                     return false
    //                 }
    //             }
    //
    //             return true;
    //         })
    // }
}
