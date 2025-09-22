import { Injectable } from '@angular/core';
import {CacheHelper, CoreService} from '@devfu/common';
import {HttpClient} from '@angular/common/http';
import {Lot} from '@app/models/lot.model';
import {Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LotService extends CoreService {
    cache = new CacheHelper<Lot>();
    constructor(protected http: HttpClient) {
        super('lot');
        console.log('LotService Ready...');
    }
    createLot(lot: Lot): Observable<Lot> {
        this.cache.invalidateCollection();
        return this.http.post<Lot>(this.endpoint(), JSON.stringify(lot), this.options);
    }
    getAllLots(): Observable<Lot[]> {
        this.cache.invalidateCollection();
        return this.cache.returnAll(this.http.get<Lot[]>(this.endpoint(), this.options));
    }
    getLotsForView(page: number, filter: string, pageDifference: number): Observable<Lot[]> {
        this.cache.invalidateCollection();
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'view'), {
            params: {
                page: page,
                q: filter,
                pageDifference: pageDifference
            }
        }));
    }
    getLastLotViewPage(page: number, filter: string, pageDifference: number): Observable<Lot[]> {
        this.cache.invalidateCollection();
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'view', 'last'), {
            params: {
                page: page,
                q: filter,
                pageDifference: pageDifference
            }
        }));
    }
    getLotCount(filter: string): Observable<number> {
        this.cache.invalidateCollection();
        return this.http.get<number>(this.buildEndpoint('lot', 'count'), {
            params: {
                q: filter
            }
        });
    }
    deleteLot(lotID: number): Observable<any> {
        this.cache.invalidate(lotID);
        return this.http.delete<any>(this.endpoint(lotID), this.options);
    }
    getLot(lotID: number): Observable<Lot> {
        this.cache.invalidate(lotID);
        return this.cache.return(lotID, this.http.get<Lot>(this.endpoint(lotID), this.options));
    }
    updateLot(lot: Lot): Observable<Lot> {
        this.cache.invalidate(lot.id);
        return this.http.put<Lot>(this.endpoint(lot.id), JSON.stringify(lot), this.options);
    }
}
