import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from '../../shared/interfaces/api';

const WISHLIST = environment.baseUrl + 'v1/wishlist';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);

  /** Ids of the products in the wishlist: lets every product card show a filled heart. */
  readonly ids = signal<string[]>([]);
  readonly count = computed(() => this.ids().length);

  has(productId: string): boolean {
    return this.ids().includes(productId);
  }

  getWishlist(): Observable<{ count: number; data: Product[] }> {
    return this.http
      .get<{ count: number; data: Product[] }>(WISHLIST)
      .pipe(tap((res) => this.ids.set(res.data.map((p) => p._id))));
  }

  add(productId: string): Observable<{ data: string[]; message: string }> {
    return this.http
      .post<{ data: string[]; message: string }>(WISHLIST, { productId })
      .pipe(tap((res) => this.ids.set(res.data)));
  }

  remove(productId: string): Observable<{ data: string[]; message: string }> {
    return this.http
      .delete<{ data: string[]; message: string }>(`${WISHLIST}/${productId}`)
      .pipe(tap((res) => this.ids.set(res.data)));
  }

  reset(): void {
    this.ids.set([]);
  }
}
