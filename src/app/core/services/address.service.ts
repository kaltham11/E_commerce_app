import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Address } from '../../shared/interfaces/api';

const ADDRESSES = environment.baseUrl + 'v1/addresses';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private readonly http = inject(HttpClient);

  getAddresses(): Observable<{ results: number; data: Address[] }> {
    return this.http.get<{ results: number; data: Address[] }>(ADDRESSES);
  }

  getAddress(id: string): Observable<{ data: Address }> {
    return this.http.get<{ data: Address }>(`${ADDRESSES}/${id}`);
  }

  addAddress(address: Omit<Address, '_id'>): Observable<{ data: Address[] }> {
    return this.http.post<{ data: Address[] }>(ADDRESSES, address);
  }

  removeAddress(id: string): Observable<{ data: Address[] }> {
    return this.http.delete<{ data: Address[] }>(`${ADDRESSES}/${id}`);
  }
}
