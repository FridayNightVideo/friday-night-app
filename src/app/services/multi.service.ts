import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {Log} from '@devfu/common';

@Injectable()
export class MultiService {
    constructor() {
        Log.c('MultiService Ready...');
    }

    get(entityType: string): Observable<any[]> {
        throw new Error(`Tried to use MultiService with '${entityType}' which didn't exist.`);
    }
}
