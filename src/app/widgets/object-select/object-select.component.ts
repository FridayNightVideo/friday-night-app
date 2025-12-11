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
        // array of objects is provided as input, so fill autocomplete options array and set this field as required
        if (this.object) {
            this.selectObjects = this.object;
            this.shownObjects = this.selectObjects;
            this.formControl.setValidators([Validators.required]);
        }
        else {
            // using service to get objects to be sued as autocomplete options for field
            this.multiService.get(this.objectType, this.currentObjectID).subscribe(objects => {
                this.selectObjects = objects;
                this.shownObjects = this.selectObjects;
            });
        }
        this.formControl.valueChanges.subscribe(value => this.processFormControlChanges(value));
    }

    displayText(obj: any): string {
        if (!obj) return ''; // return empty string if displaying text of falsy value
        if (this.displayFn && this.displayFn instanceof Function) {
            return this.displayFn(obj); // if function parsed in as input, then use function to display text
        }
        if (this.displayField) {
            // if its id is provided instead of the full object
            if (typeof obj === 'number') {
                if (obj == -1) {
                    return this.currentInput;
                }
                // use the display field input to determine what property of the objects to be displayed to users
                for (let index = 0; index < this.selectObjects.length; index++) {
                    if (obj == this.selectObjects[index]['id']) {
                        return this.selectObjects[index][this.displayField];
                    }
                }
            }
            else if (obj === '') {
                return '';
            }
            return obj[this.displayField]; // return title of object if it is provided as an object instead of its id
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

    // refreshing the options for the object select field, used to update the field's options without refreshing the whole page
    refresh() {
        this.multiService.get(this.objectType, this.currentObjectID).subscribe(objects=> {
            this.selectObjects = objects;
            this.shownObjects = this.selectObjects;
        });
    }

    // adding new objects is currently not used in any object-select fields within app, however if objects need to be allowed to be added directly from the field, this method will be used and hence needs to be updated
    createNew() {
        let component = editComponentFactory(this.objectType);
        this.dialogService.open<typeof component>(component, {}).subscribe((x: any) => {
            this.selectObjects.push(x);
            this.formControl.setValue(x);
        });
    }

    // function called whenever a change occurs within the form control
    processFormControlChanges(v: string | any) {
        // blocking repeat loops, that were occurring with same filter string
        if (!this.loop) {
            if (v) {
                if (typeof v === 'string') {
                    // user typing in field
                    this.updateFilter(v);
                    if (v === '') {
                        this.objectChange.emit(v); // emit result to component where field is located on
                        this.loop = true; // blocking repeat loops, that were occurring with same filter string
                        this.currentInput = v;
                        this.formControl.setValue(v); // setting the value of this component's formControl
                    } else {
                        let sameIDCounter = 0;
                        let uniqueID = 0;
                        // loop to determine if there are any objects and how many match the filter string provided
                        for (let index = 0; index < this.selectObjects.length; index++) {
                            if (this.selectObjects[index].title === v) {
                                sameIDCounter++;
                                uniqueID = this.selectObjects[index].id;
                            }
                        }
                        // if there is only one valid match, set the value of this field to that object, as if the user has selected that option from the autocomplete list
                        if (sameIDCounter == 1 && uniqueID > 0) {
                            this.objectChange.emit(uniqueID);
                            this.loop = true;
                            this.formControl.setValue(uniqueID);
                        } else {
                            // if there is more than one match, set the field as invalid, but keep the displayed string in the field, as what the user has entered
                            this.objectChange.emit(-1);
                            this.loop = true;
                            this.currentInput = v;
                            this.formControl.setValue(-1);
                        }
                    }
                }
                else if (typeof (v) === 'object') {
                    // user selected option from autocomplete list
                    if (v) {
                        this.updateFilter(v); // update autocomplete list
                        this.objectChange.emit(v); // emit result to component where field is located on
                        this.loop = true; // blocking repeat loops, that were occurring with same filter string
                        this.formControl.setValue(v.id); // setting the correct value of this component's formControl
                    }
                }
            }
            else {
                // if formControl is empty, set to defaults
                this.updateFilter('');
                this.objectChange.emit('');
                this.loop = true;
                this.currentInput = '';
                this.formControl.setValue('');
            }
        }
        else {
            this.loop = false; // allowing reaccess to function
        }
    }

    // filter function for filtering objects shown in autocomplete
    private updateFilter(search: string | Media | Lot) {
        if (typeof search === 'object') {
            this.shownObjects = this.selectObjects.filter(v => search.id == v.id); // if object is selected from autocomplete list, shown only that object in autocomplete options
        }
        else {
            // if user is typing instead of just selecting an option initially from the autocomplete list
            // filter is case-insensitive and also whitespace insensitive, where the filter treats the input in the formControl and the titles of each object as a long string without any whitespace, where any object option is shown if the filter string without any whitespace is contained within a object's title without any whitespace
            const filter = search.toLowerCase().trim().split(" ").join("");
            this.shownObjects = this.selectObjects.filter(o=> {
                return o.title.toLowerCase().trim().split(" ").join("").includes(filter);
            });
        }
    }

    // allowing other components to set the value of this field
    setInputs(input: number) {
        if (input == 0) {
            this.formControl.reset(0); // resetting field back to empty, as no object can ever have id equal to 0
        } else if (input) {
            setTimeout(() => {
                // setting the value of the field to an object
                for (let index = 0; index < this.selectObjects.length; index++) {
                    if (this.selectObjects[index].id == input) {
                        this.formControl.reset(this.selectObjects[index].id); // resetting the field to an object
                    }
                }
            }, 200);
        }
    }

    // validator function for object select field
    validObjectSelect() : ValidatorFn {
        return (control:AbstractControl): ValidationErrors | null => {
            // allow any value of string, but if formControl is set to the number -1, then the input in the field is invalid
            if (typeof control.value === 'number') {
                let object:number = control.value;
                if (object == -1) {
                    return ({invalidObjectSelect: true});
                }
            }
            return null;
        }
    }

    // allow user to have keyboard shortcuts while using field
    handleKeyUp(event: KeyboardEvent) {
        // if user clicks enter while using field
        if (event.key === 'Enter') {
            // if usage is 'create', then keyboard entry was on a field on a data entry page, however if it is 'update' then keyboard entry was on a field on an edit page
            if (this.usage === 'create') {
                if (event.altKey && event.ctrlKey) {
                    this.keyEntry.emit('cancel'); // crt+alt+enter
                } else if (this.validate()) {
                    if (event.ctrlKey) {
                        this.keyEntry.emit('save'); // crt+enter
                    } else if (event.altKey) {
                        this.keyEntry.emit('save and new'); // alt+enter
                    }
                }
            }
            else if (this.usage === 'update') {
                if (event.altKey && event.ctrlKey) {
                    this.keyEntry.emit('delete'); // crt+alt+enter
                } else if (event.altKey) {
                    this.keyEntry.emit('cancel'); // alt+enter
                } else if (this.validate()) {
                    if (event.ctrlKey) {
                        this.keyEntry.emit('save'); // crt+enter
                    }
                }
            }
        }
    }
}
