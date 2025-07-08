import { Injectable } from '@angular/core';
import {CacheHelper, CoreService} from '@devfu/common';
import {HttpClient} from '@angular/common/http';
import {Lot} from '../models/lot.model';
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
  getLots(): Observable<Lot[]> {
    this.cache.invalidateCollection();
    return this.cache.returnAll(this.http.get<Lot[]>(this.endpoint(), this.options));
  }
  getViewLots(page: number, filter: string): Observable<Lot[]> {
    this.cache.invalidateCollection();
    if (page > 0) {
      if (filter === '') {
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'empty_filter', page), this.options));
      }
      else {
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'all', page, filter), this.options));
      }
    }
    else {
      if (filter === '') {
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'initial'), this.options));
      }
      else {
        return this.cache.returnAll(this.http.get<Lot[]>(this.buildEndpoint('lot', 'first_page', filter), this.options));
      }
    }
  }
  getCount(filter: string): Observable<number> {
    return this.http.get<number>(this.buildEndpoint('lot', 'count', filter));
  }
  deleteLot(lotID: number): Observable<any> {
    this.cache.invalidate(lotID);
    return this.http.delete<any>(this.endpoint(lotID), this.options);
  }
  getLot(lotID: number): Observable<Lot> {
    return this.cache.return(lotID,
      this.http.get<Lot>(this.endpoint(lotID), this.options)
    );
  }
  updateLot(lot: Lot): Observable<Lot> {
    this.cache.invalidate(lot.id);
    return this.http.put<Lot>(this.endpoint(lot.id), JSON.stringify(lot), this.options);
  }
}
