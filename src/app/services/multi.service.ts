import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {Log} from '@devfu/common';
import {MediaService} from './media.service';
import {LotService} from './lot.service';

@Injectable()
export class MultiService {
    constructor(protected mediaService: MediaService,
                protected lotService: LotService) {
        Log.c('MultiService Ready...');
    }

    supportedTypes() {
      return ['media', 'lot'];
    }

    get(entityType: string): Observable<any[]> {
        if (entityType === 'media') {
          return this.mediaService.getParentsWithID();
        }
        if (entityType === 'lot') {
          return this.lotService.getLots();
        }
        // if (entityType === 'barcode') {
        //   return this.mediaService.getParentsWithBarcode();
        // }

        throw new Error(`Tried to use MultiService with '${entityType}' which didn't exist.`);
    }
}
