import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order, ShippingAddress } from '../../shared/interfaces/api';

const API = environment.baseUrl;

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  /** Cash on delivery (v2 orders go with the v2 cart). */
  createCashOrder(cartId: string, shippingAddress: ShippingAddress): Observable<any> {
    return this.http.post(`${API}v2/orders/${cartId}`, { shippingAddress });
  }

  /**
   * Online payment: the API answers with a Stripe page (session.url).
   * After paying, Stripe sends the user back to `<returnUrl>/allorders`.
   */
  checkoutSession(cartId: string, shippingAddress: ShippingAddress, returnUrl: string): Observable<any> {
    return this.http.post(`${API}v1/orders/checkout-session/${cartId}`, { shippingAddress }, {
      params: { url: returnUrl },
    });
  }

  getUserOrders(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${API}v1/orders/user/${userId}`);
  }

  getAllOrders(page = 1): Observable<{ data: Order[] }> {
    return this.http.get<{ data: Order[] }>(`${API}v1/orders/`, { params: { page } });
  }
}
