import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class PrintingService {
    protected headers = {
        'Content-Type': 'application/json'
    };
    protected options = {headers: this.headers};

    constructor(protected http: HttpClient) {
        console.log('PrintingService Ready...');
    }

    printQRCode(apiEndpoint: string, qrCodeB64: string) {
        return this.http.post<string>(apiEndpoint+'printer/print', JSON.stringify(qrCodeB64));
    }
}
