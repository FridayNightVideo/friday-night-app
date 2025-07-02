import { Injectable } from '@angular/core';
import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class ValidatorService {
  constructor() {}
}
export function validObject() : ValidatorFn {
  return (control:AbstractControl) : ValidationErrors | null => {
    let object:number = control.value;
    if (object == -1) {
      return ({validObject: true});
    }
    else {
      return null;
    }
  }
}
export function validObjectSelect() : ValidatorFn {
  return (control:AbstractControl): ValidationErrors | null => {
    if (typeof control.value === 'number') {
      let object:number = control.value;
      if (object == -1) {
        return ({validObjectSelect: true});
      }
    }
    return null;
  }
}
export function validCost() : ValidatorFn {
  return (control:AbstractControl) : ValidationErrors | null => {
    let cost:String = control.value;
    if (cost === '' || !cost) {
      return null;
    }
    cost = cost.trim().split(" ").join("");
    let currency = "";
    let cost_number = "";
    if (/^\d$/.test(cost.charAt(0))) {
      cost_number = cost.charAt(0);
      for (let j = 1; j < cost.length; j++) {
        if (!(/^\d$/.test(cost.charAt(j)))) {
          for (let a = j; a < cost.length; a++) {
            if (/^\d$/.test(cost.charAt(a))) {
              return ({validCost: true});
            }
          }
          currency = cost.substring(j, cost.length);
          break;
        }
        cost_number += cost.charAt(j);
      }
    }
    else {
      currency = cost.charAt(0);
      for (let i = 1; i < cost.length; i++) {
        if (/^\d$/.test(cost.charAt(i))) {
          if (!(/^\d+$/.test(cost.substring(i, cost.length)))) {
            return ({validCost: true});
          }
          else {
            cost_number = cost.substring(i, cost.length);
            break;
          }
        }
        currency += cost.charAt(i);
      }
    }
    if (/^\d+$/.test(cost_number)) {
      return null;
    }
    else {
      return ({validCost: true});
    }
  }
}

// export function validOrdinal() : ValidatorFn {
//   return (control:AbstractControl) : ValidationErrors | null => {
//     console.log(typeof control.value);
//     console.log(control.value);
//     if (typeof control.value === 'object' && control.value != '') {
//       return ({validOrdinal: true});
//     }
//     else {
//       return null;
//     }
//   }
// }

// export function validMediaType(): ValidatorFn {
//   return (control: AbstractControl) : ValidationErrors | null => {
//     let type:string = control.value;
//     type = type.trim();
//     const REQUIRED_TYPES:string[] = ['UHD', 'BD', 'DVD', 'COLLECTION', 'CASE']
//     if (!(type.toUpperCase() in REQUIRED_TYPES)) {
//       return ({validMediaType: true});
//     }
//     return null;
//   }
// }
