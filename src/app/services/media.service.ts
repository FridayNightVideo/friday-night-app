import { Injectable } from '@angular/core';
import {CacheHelper, CoreService} from '@devfu/common';
import {HttpClient} from '@angular/common/http';
import {Media} from '../models/media.model';
import {Observable} from 'rxjs';
import {MediaView} from '../models/media-view.model';

@Injectable({
  providedIn: 'root'
})
export class MediaService extends CoreService {
  cache = new CacheHelper<Media>();
  cacheView = new CacheHelper<MediaView>()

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
    return this.cache.returnAll(this.http.get<Media[]>(this.buildEndpoint('media', 'create', barcode), this.options));
  }
  getMedia(mediaID: number): Observable<Media> {
    return this.cache.return(mediaID,
      this.http.get<Media>(this.endpoint(mediaID), this.options)
    );
  }
  updateMedia(media: Media): Observable<Media> {
    this.cache.invalidate(media.id);
    return this.http.put<Media>(this.endpoint(media.id), JSON.stringify(media), this.options);
  }
  getParents(page: number, filter: string): Observable<MediaView[]> {
    this.cacheView.invalidateCollection();
    if (page > 0) {
      if (filter === '') {
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'empty_filter', page), this.options));
      }
      else {
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'all', page, filter), this.options));
      }
    }
    else {
      if (filter === '') {
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'initial'), this.options));
      }
      else {
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'first_page', filter), this.options));
      }
    }
  }
  getCount(filter: string): Observable<number> {
    return this.http.get<number>(this.buildEndpoint('media', 'count', filter));
  }
  getParentsWithID(): Observable<Media[]> {
    this.cache.invalidateCollection();
    return this.cache.returnAll(this.http.get<Media[]>(this.buildEndpoint('media', 1, 'parent'), this.options));
  }
  // getParentsWithBarcode(): Observable<Media[]> {
  //   this.cache.invalidateCollection();
  //   return this.cache.returnAll(this.http.get<Media[]>(this.buildEndpoint('media', 1, 'barcode'), this.options));
  // }
  deleteMedia(mediaID: number): Observable<any> {
    this.cache.invalidate(mediaID);
    return this.http.delete<any>(this.endpoint(mediaID), this.options);
  }
}
