import {Type} from '@angular/core';

export function editComponentFactory(dataType: string): Type<any> {
    // Map valid components from strings to the component used to edit them
    //
    // eg.
    // if (dataType === 'site') {
    //     return SiteEditComponent
    // } else if (dataType === 'user_password') {
    //     return UserPasswordEditComponent
    // }

    throw new Error(`Don't have edit type defined for ${dataType}`)
}
