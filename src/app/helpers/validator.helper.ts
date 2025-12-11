import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';

// validator function for required fields, ensuring that required fields need at least one character that isn't a space character
export function requiredField() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let fieldValue:string = control.value;
        if (fieldValue.trim() === '') {
            return ({invalidRequiredValue: true});
        }
        return null
    }
}

// validator function for a valid printer name
export function validPrinter(): ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let printerName:string = control.value; // getting printer name field input
        printerName = printerName.trim(); // removing leading and trailing whitespace from input
        // checking if inputted printer name is a reserved name
        if (printerName === '' || printerName === 'numberOfPrinters' || printerName === 'currentPrinter' || printerName === 'current_user') {
            return ({invalidPrinterName: true});
        }
        // checking if inputted printer name starts with 'printer' and hence could potentially be a reserved name
        if (printerName.startsWith('printer')) {
            let printerSubstring: string = printerName.substring(7); // getting the rest of the printer name without 'printer' to check if the name is a reserved name
            // checking if the remaining part of the printer name is numeric and hence would be reserved
            if (/^\d+$/.test(printerSubstring)) {
                return ({invalidPrinterName: true});
            }
        }
        // checking if the inputted printer name is the same as any printer already in local storage
        if (Number(localStorage.getItem('numberOfPrinters')) > 0) {
            // looping through all printers in local storage
            for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
                // getting the name of the current iterated printer
                let currentPrinter = localStorage.getItem('printer'+(i+1).toString());
                if (currentPrinter) {
                    // checking if the current iterated printer has the same name as the inputted printer name, as if so this name is not allowed
                    if (printerName === currentPrinter.trim()) {
                        return ({invalidPrinterName: true});
                    }
                }
            }
        }
        return null;
    }
}

// validator function for a valid ordinal value
export function validOrdinal(parentID: number) : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let ordinal:string = control.value; // getting ordinal field input
        // checking if ordinal field is empty
        if (ordinal === '' || ordinal === null) {
            return null;
        }
        else if (!ordinal) {
            return ({invalidOrdinal: true}); // returning invalid if ordinal field is falsy but not '' or null (e.g. '0')
        }
        else if (parentID > 0) {
            return null; // returning valid if valid parent ID is provided as parameter
        }
        else {
            return ({invalidOrdinal: true}); // returning invalid as invalid parent ID is provided as parameter
        }
    }
}

// validator function for a valid input in an object select field
export function validObject() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let object:number = control.value;
        // checking if input is equal to -1 and hence is an invalid object
        if (object == -1) {
            return ({invalidObject: true});
        }
        else {
            return null;
        }
    }
}

// validator function for a valid cost value
export function validCost() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let cost:string = control.value; // getting cost field input
        // checking if input is empty and hence valid
        if (cost === '' || !cost) {
            return null;
        }
        cost = cost.trim().split(' ').join(''); // removing all whitespace in input
        // checking if first character in input is a digit
        if (/^\d$/.test(cost.charAt(0))) {
            // looping through the rest of the characters in the input
            for (let costCounter = 1; costCounter < cost.length; costCounter++) {
                // checking if there is a character that is not a digit
                if (!(/^\d$/.test(cost.charAt(costCounter)))) {
                    // checking if there are any remaining characters that are digits, as this would mean the input would have a digit followed by non-digit characters, followed by another digit, which is an invalid sequence for cost input
                    if (/[0-9]+/.test(cost.substring(costCounter, cost.length))) {
                        return ({invalidCost: true});
                    }
                    else {
                        return null; // returning null because full input has been checked and input is a digit followed by non-digit characters, which is a valid sequence for cost input
                    }
                }
            }
            return null; // returning null because full input has been checked and input is only digits, which is a valid sequence for cost input
        }
        else {
            // looping through the rest of the characters in the input
            for (let costCounter = 1; costCounter < cost.length; costCounter++) {
                // checking if next character in input is a digit
                if (/^\d$/.test(cost.charAt(costCounter))) {
                    // checking if there are any remaining characters that are not digits, as this would mean the input would have a non-digit followed by digits, followed by another non-digit, which is an invalid sequence for cost input
                    if (!(/^\d+$/.test(cost.substring(costCounter, cost.length)))) {
                        return ({invalidCost: true});
                    }
                    else {
                        return null; // returning null because full input has been checked and input is a non-digit followed by only digit characters, which is a valid sequence for cost input
                    }
                }
            }
            return ({invalidCost: true}); // invalid cost input, as full input has been checked and it contains no digit characters, which is an invalid sequence for cost input
        }
    }
}
