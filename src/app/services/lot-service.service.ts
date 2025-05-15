/*import { Injectable } from '@angular/core';
import {Observable} from 'rxjs';
import {server_url} from '../../environments/environment';
import {FormGroup} from '@angular/forms';
import {Log} from '@devfu/common';
import {HttpClient, HttpHeaders} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LotService {
  constructor(private http: HttpClient) {}
  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };
  saveLot(lotForm: FormGroup): Observable<any> {
    return this.http
      .post(`${server_url}/lot_data`, {'title': lotForm.value.title, 'description': lotForm.value.description, 'cost': lotForm.value.cost, 'aquisition_date': lotForm.value.aquisition_date}, this.httpOptions);
  }
}*/
