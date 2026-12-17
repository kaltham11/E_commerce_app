import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart } from '../../shared/interfaces/api';

// the v2 cart is the newest one and is the only one that supports coupons
const CART = environment.baseUrl + 'v2/cart';

export interface CartResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string;
  data: Cart;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);

  /** The cart as last returned by the API, shared by the navbar and the cart page. */
  readonly cart = signal<Cart | null>(null);
  readonly cartId = signal<string>('');
  readonly count = computed(() => this.cart()?.products?.length ?? 0);

  private keep = tap((res: CartResponse) => this.store(res));

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(CART).pipe(this.keep);
  }

  addToCart(productId: string): Observable<CartResponse> {
    return this.http.post<CartResponse>(CART, { productId }).pipe(this.keep);
  }

  updateCount(productId: string, count: number): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${CART}/${productId}`, { count }).pipe(this.keep);
  }

  removeItem(productId: string): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${CART}/${productId}`).pipe(this.keep);
  }

  clearCart(): Observable<any> {
    return this.http.delete(CART).pipe(tap(() => this.reset()));
  }

  applyCoupon(couponName: string): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${CART}/applyCoupon`, { couponName }).pipe(this.keep);
  }

  reset(): void {
    this.cart.set(null);
    this.cartId.set('');
  }

  private store(res: CartResponse): void {
    // "add to cart" answers with products as plain ids, so only keep full answers
    this.cartId.set(res?.cartId || res?.data?._id || '');
    const products = res?.data?.products ?? [];
    const populated = products.every((p: any) => p.product && typeof p.product === 'object');
    if (populated) {
      this.cart.set(res.data);
      return;
    }
    // refresh once to get the product details (title, image...) the cart page needs
    this.http.get<CartResponse>(CART).subscribe({
      next: (full) => {
        this.cart.set(full.data);
        this.cartId.set(full.cartId || full.data?._id);
      },
    });
  }
}
