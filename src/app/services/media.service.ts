import { Injectable } from '@angular/core';
import {CacheHelper, CoreService} from '@devfu/common';
import {HttpClient} from '@angular/common/http';
import {Media} from '../models/media.model';
import {Observable} from 'rxjs';
import {Lot} from '../models/lot.model';

@Injectable({
  providedIn: 'root'
})
export class MediaService extends CoreService {
  cache = new CacheHelper<Media>();
  constructor(protected http: HttpClient) {
    super('media');
    console.log('MediaService Ready...');
  }
  createMedia(media: Media): Observable<Media> {
    this.cache.invalidateCollection();
    return this.http.post<Media>(this.endpoint(), JSON.stringify(media), this.options);
  }
  checkForBarcode(barcode: string): Observable<Media[]> {
    this.cache.invalidateCollection();
    return this.cache.returnAll(this.http.get<Media[]>(this.endpoint(barcode), this.options));
  }
  getParents(): Observable<Media[]> {
    this.cache.invalidateCollection();
    return this.cache.returnAll(this.http.get<Media[]>(this.endpoint(), this.options));
  }
  getParentsWithBarcode(): Observable<Media[]> {
    this.cache.invalidateCollection();
    return this.cache.returnAll(this.http.get<Media[]>(this.buildEndpoint('media', 1, 'barcode'), this.options));
  }
}
