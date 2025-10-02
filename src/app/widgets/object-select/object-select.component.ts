import {
    Component,
    ElementRef,
    EventEmitter,
    Input,
    OnInit,
    Output,
    ViewChild
} from '@angular/core';
import {
    AbstractControl,
    FormControl,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators
} from '@angular/forms';
import {MultiService} from '@app/services/multi.service';
import {editComponentFactory} from '@app/helpers/edit-component.factory';
import {DialogService} from '@devfu/common';
import {MatAutocomplete, MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {MatIconButton} from '@angular/material/button';
import {MatFormField, MatInput, MatSuffix, MatError, MatLabel} from '@angular/material/input';
import {MatIcon} from '@angular/material/icon';
import {Media} from '@app/models/media.model';
import {Lot} from '@app/models/lot.model';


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
        MatError,
        MatLabel
  ],
})
export class ObjectSelectComponent implements OnInit {
    @Input() value: number | string = '';
    @Output() valueChange = new EventEmitter<number>();
    @Input() object: any;
    @Output() objectChange = new EventEmitter<any>();
    @Output() keyEntry = new EventEmitter<string>();
    @Input() label: string = 'Select';
    @Input() objectType: string = '';
    @Input() currentObjectID: number = 0;
    @Input() displayFn!: Function;
    @Input() displayField!: string;
    @Input() error!: string;
    @Input() usage: string = '';

    @Input() enableNew: boolean = false;

    selectObjects: any[] = [];
    shownObjects: any[] = [...this.selectObjects];
    formControl: FormControl = new FormControl<any>('', [this.validObjectSelect()]);
    loop: boolean = false;
    currentInput: string = '';
    @ViewChild('input') input!: ElementRef<HTMLInputElement>;

    constructor(protected multiService: MultiService,
                private dialogService: DialogService) {
    }

    ngOnInit() {
        if (this.object) {
            this.selectObjects = this.object;
            this.shownObjects = this.selectObjects;
            this.formControl.setValidators([Validators.required]);
        }
        else {
            this.multiService.get(this.objectType, this.currentObjectID).subscribe( objects => {
                this.selectObjects = objects;
                this.shownObjects = this.selectObjects;
                if (this.value) {
                    let o = objects.find((v,i,a) => {return v?.id === this.value});
                    this.formControl.setValue(o);
                }
            });
        }
        this.formControl.valueChanges.subscribe(value => this.processFormControlChanges(value));
    }

    displayText(obj: any): string {
        if (!obj) return '';
        if (this.displayFn && this.displayFn instanceof Function) {
            return this.displayFn(obj);
        }
        if (this.displayField) {
            if (typeof obj === 'number') {
                if (obj == -1) {
                    return this.currentInput;
                }
                for (let index = 0; index < this.selectObjects.length; index++) {
                    if (obj == this.selectObjects[index]['id']) {
                        return this.selectObjects[index][this.displayField];
                    }
                }
            }
            else if (obj === '') {
                return '';
            }
            return obj[this.displayField];
        }
        for(let v of Object.values(obj)) {
            if (typeof(v) === 'string') {
                return v
            }
        }
        return Object.values(obj).toString();
    }

    validate(): boolean {
        return this.formControl.valid;
    }

    refresh() {
        this.multiService.get(this.objectType, this.currentObjectID).subscribe(objects=> {
            this.selectObjects = objects;
            this.shownObjects = this.selectObjects;
        });
    }

    createNew() {
        let component = editComponentFactory(this.objectType);
        this.dialogService.open<typeof component>(component, {}).subscribe((x: any) => {
            this.selectObjects.push(x);
            this.formControl.setValue(x);
        });
    }

    processFormControlChanges(v: string | any) {
        if (!this.loop) {
            if (v) {
                if (typeof v === 'string') {
                    this.updateFilter(v);
                    if (v === '') {
                        this.objectChange.emit(v);
                        this.loop = true;
                        this.currentInput = v;
                        this.formControl.setValue(v);
                    } else {
                        let sameIDCounter = 0;
                        let uniqueID = 0;
                        for (let index = 0; index < this.selectObjects.length; index++) {
                            if (this.selectObjects[index].title === v) {
                                sameIDCounter++;
                                uniqueID = this.selectObjects[index].id;
                            }
                        }
                        if (sameIDCounter == 1 && uniqueID > 0) {
                            this.objectChange.emit(uniqueID);
                            this.loop = true;
                            this.formControl.setValue(uniqueID);
                        } else {
                            this.objectChange.emit(-1);
                            this.loop = true;
                            this.currentInput = v;
                            this.formControl.setValue(-1);
                        }
                    }
                }
                else if (typeof (v) === 'object') {
                    if (v) {
                        this.updateFilter(v);
                        this.objectChange.emit(v);
                        this.loop = true;
                        this.formControl.setValue(v.id);
                    }
                }
            }
            else {
                this.updateFilter('');
                this.objectChange.emit('');
                this.loop = true;
                this.currentInput = '';
                this.formControl.setValue('');
            }
        }
        else {
            this.loop = false;
        }
    }

    private updateFilter(search: string | Media | Lot) {
        if (typeof search === 'object') {
            this.shownObjects = this.selectObjects.filter(v => search.id == v.id);
        }
        else {
            const filter = search.toLowerCase().trim().split(" ").join("");
            this.shownObjects = this.selectObjects.filter(o=> {
                return o.title.toLowerCase().trim().split(" ").join("").includes(filter);
            });
        }
    }

    setInputs(input: number) {
        if (input == 0) {
            this.formControl.reset(0);
        } else if (input) {
            setTimeout(() => {
                for (let index = 0; index < this.selectObjects.length; index++) {
                    if (this.selectObjects[index].id == input) {
                        this.formControl.reset(this.selectObjects[index].id);
                    }
                }
            }, 200)
        }
    }

    validObjectSelect() : ValidatorFn {
        return (control:AbstractControl): ValidationErrors | null => {
            if (typeof control.value === 'number') {
                let object:number = control.value;
                if (object == -1) {
                    return ({invalidObjectSelect: true});
                }
            }
            return null;
        }
    }

    handleKeyUp(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            if (this.usage === 'create') {
                if (event.altKey && event.ctrlKey) {
                    this.keyEntry.emit('cancel');
                } else if (this.validate()) {
                    if (event.ctrlKey) {
                        this.keyEntry.emit('save');
                    } else if (event.altKey) {
                        this.keyEntry.emit('save and new');
                    }
                }
            }
            else if (this.usage === 'update') {
                if (event.altKey && event.ctrlKey) {
                    this.keyEntry.emit('delete');
                } else if (event.altKey) {
                    this.keyEntry.emit('cancel');
                } else if (this.validate()) {
                    if (event.ctrlKey) {
                        this.keyEntry.emit('save');
                    }
                }
            }
        }
    }
}
