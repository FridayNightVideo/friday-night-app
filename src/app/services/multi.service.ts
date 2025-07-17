import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {Log} from '@devfu/common';
import {MediaService} from '@app/services/media.service';
import {LotService} from '@app/services/lot.service';

@Injectable()
export class MultiService {
    constructor(protected mediaService: MediaService,
                protected lotService: LotService) {
        Log.c('MultiService Ready...');
    }

    get(entityType: string): Observable<any[]> {
        if (entityType === 'media') {
          return this.mediaService.getAllParents();
        }
        if (entityType === 'lot') {
          return this.lotService.getAllLots();
        }

        throw new Error(`Tried to use MultiService with '${entityType}' which didn't exist.`);
    }
}
