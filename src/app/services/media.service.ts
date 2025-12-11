import { Injectable } from '@angular/core';
import {CacheHelper, CoreService} from '@devfu/common';
import {HttpClient} from '@angular/common/http';
import {Media} from '@app/models/media.model';
import {Observable} from 'rxjs';
import {MediaView} from '@app/models/media-view.model';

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
    getMediaByBarcode(barcode: string): Observable<Media[]> {
        this.cache.invalidateCollection();
        return this.cache.returnAll(this.http.get<Media[]>(this.buildEndpoint('media', 'create'), {
            params: {
                barcode: barcode
            }
        }));
    }
    getMedia(mediaID: number): Observable<Media> {
        this.cache.invalidate(mediaID);
        return this.cache.return(mediaID, this.http.get<Media>(this.endpoint(mediaID), this.options));
    }
    getMediaIDFromAssetTag(assetTag: string): Observable<number> {
        this.cache.invalidateCollection();
        return this.http.get<number>(this.buildEndpoint('media', 'qrscan'), {
            params: {
                assetTag: assetTag
            }
        });
    }
    getMediaQRCode(mediaID: number): Observable<string> {
        this.cache.invalidate(mediaID);
        return this.http.get<string>(this.buildEndpoint('media', 'qrview', mediaID));
    }
    getMediaAssetTag(mediaID: number): Observable<string> {
        this.cache.invalidate(mediaID);
        return this.http.get<string>(this.buildEndpoint('media', 'assettag', mediaID));
    }
    getMediaDetails(mediaID: number): Observable<MediaView> {
        this.cacheView.invalidate(mediaID);
        return this.cacheView.return(mediaID, this.http.get<MediaView>(this.buildEndpoint('media', 'details', mediaID), this.options));
    }
    updateMedia(media: Media): Observable<Media> {
        this.cache.invalidate(media.id);
        return this.http.put<Media>(this.endpoint(media.id), JSON.stringify(media), this.options);
    }
    getMediaForView(page: number, filter: string, pageDifference: number): Observable<MediaView[]> {
        this.cacheView.invalidateCollection();
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'view'), {
            params: {
                page: page,
                q: filter,
                pageDifference: pageDifference
            }
        }));
    }
    getLastMediaViewPage(page: number, filter: string, pageDifference: number): Observable<MediaView[]> {
        this.cacheView.invalidateCollection();
        return this.cacheView.returnAll(this.http.get<MediaView[]>(this.buildEndpoint('media', 'view', 'last'), {
            params: {
                page: page,
                q: filter,
                pageDifference: pageDifference
            }
        }));
    }
    getMediaCount(filter: string): Observable<number> {
        this.cache.invalidateCollection();
        return this.http.get<number>(this.buildEndpoint('media', 'count'), {
            params: {
                q: filter
            }
        });
    }
    getAllParents(currentMediaID: number): Observable<Media[]> {
        this.cache.invalidateCollection();
        return this.cache.returnAll(this.http.get<Media[]>(this.endpoint(), {
            params: {
                currentMediaID: currentMediaID
            }
        }));
    }
    deleteMedia(mediaID: number): Observable<any> {
        this.cache.invalidate(mediaID);
        return this.http.delete<any>(this.endpoint(mediaID), this.options);
    }
}
