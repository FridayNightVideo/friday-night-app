import {Component, EventEmitter, Input, OnInit, Output, Type} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {MultiService} from '../../services/multi.service';
import {editComponentFactory} from '../../helpers/edit-component.factory';
import {DialogService} from '@devfu/common';
import {MatFormField, MatSuffix} from '@angular/material/form-field.d-BJpDa0PI';
import {MatAutocomplete, MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {MatIcon} from '@angular/material/icon-module.d-BeibE7j0';
import {MatIconButton} from '@angular/material/button';
import {MatInput} from '@angular/material/input';
import {NgForOf, NgIf} from '@angular/common';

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
    NgForOf
  ],
})
export class ObjectSelectComponent implements OnInit{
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
    shownObjects: any[] = [];
    formControl: FormControl = new FormControl('')

    constructor(protected multiService: MultiService, private dialogService: DialogService) {
        this.formControl.valueChanges.subscribe( v => {
            if (typeof v === 'string') {
                this.updateFilter(v);
            } else {
                this.valueChange.emit(v?.id);
                this.objectChange.emit(v);
                this.object = v;
            }
        });
    }

    ngOnInit() {
        this.multiService.get(this.objectType).subscribe( objects => {
            this.selectObjects = objects;
            this.shownObjects = objects;
            if (this.value) {
                let o = objects.find((v,i,a) => { return v?.id === this.value});
                this.formControl.setValue(o);
            }
        });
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

    createNew() {
        let component = editComponentFactory(this.objectType);
        this.dialogService.open<typeof component>(component, {}).subscribe((x: any) => {
            this.selectObjects.push(x);
            this.formControl.setValue(x);
        });
    }

    private updateFilter(search: string = '') {
        const filters = search.toLowerCase().split(' ');

        this.shownObjects = this.selectObjects.filter(
            o => {
                for(let f of filters) {
                    if (this.displayText(o).toLowerCase().indexOf(f) === -1) {
                        return false
                    }
                }

                return true;
            })
    }
}
