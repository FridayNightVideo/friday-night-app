import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';

export function requiredField() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let fieldValue:string = control.value;
        if (fieldValue.trim() === '') {
            return ({invalidRequiredValue: true});
        }
        return null
    }
}
export function validPrinter(): ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let printerName:string = control.value;
        printerName = printerName.trim();
        if (printerName === '' || printerName === 'numberOfPrinters' || printerName === 'currentPrinter' || printerName === 'current_user') {
            return ({invalidPrinterName: true});
        }
        if (printerName.startsWith('printer')) {
            let printerSubstring: string = printerName.substring(7);
            if (/^\d+$/.test(printerSubstring)) {
                return ({invalidPrinterName: true});
            }
        }
        if (Number(localStorage.getItem('numberOfPrinters')) > 0) {
            for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
                let currentPrinter = localStorage.getItem('printer'+(i+1).toString());
                if (currentPrinter) {
                    if (printerName === currentPrinter.trim()) {
                        return ({invalidPrinterName: true});
                    }
                }
            }
        }
        return null;
    }
}
export function validOrdinal(parentID: number) : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let ordinal:string = control.value;
        if (ordinal === '' || ordinal === null) {
            return null;
        }
        else if (!ordinal) {
            return ({invalidOrdinal: true});
        }
        else if (parentID > 0) {
            return null;
        }
        else {
            return ({invalidOrdinal: true});
        }
    }
}
export function validObject() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let object:number = control.value;
        if (object == -1) {
            return ({invalidObject: true});
        }
        else {
            return null;
        }
    }
}
export function validCost() : ValidatorFn {
    return (control:AbstractControl) : ValidationErrors | null => {
        let cost:string = control.value;
        if (cost === '' || !cost) {
            return null;
        }
        cost = cost.trim().split(' ').join('');
        if (/^\d$/.test(cost.charAt(0))) {
            for (let costCounter = 1; costCounter < cost.length; costCounter++) {
                if (!(/^\d$/.test(cost.charAt(costCounter)))) {
                    if (/[0-9]+/.test(cost.substring(costCounter, cost.length))) {
                        return ({invalidCost: true});
                    }
                    else {
                        return null;
                    }
                }
            }
            return null;
        }
        else {
            for (let costCounter = 1; costCounter < cost.length; costCounter++) {
                if (/^\d$/.test(cost.charAt(costCounter))) {
                    if (!(/^\d+$/.test(cost.substring(costCounter, cost.length)))) {
                        return ({invalidCost: true});
                    }
                    else {
                        return null;
                    }
                }
            }
            return ({invalidCost: true});
        }
    }
}
