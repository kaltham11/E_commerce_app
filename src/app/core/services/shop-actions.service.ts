import { inject, Injectable, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { WishlistService } from './wishlist.service';
import { ToastService } from './toast.service';
import { errorMessage } from '../../shared/utils/api.utils';

/**
 * "Add to cart" and "wishlist" buttons appear on many pages (cards, details, wishlist).
 * This keeps their behavior in one place: visitors are sent to login,
 * registered users get the request + a toast.
 */
@Injectable({ providedIn: 'root' })
export class ShopActionsService {
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** product ids with a request in progress (to show spinners) */
  readonly addingToCart = signal<string[]>([]);
  readonly togglingWishlist = signal<string[]>([]);

  addToCart(productId: string, onDone?: () => void): void {
    if (!this.requireLogin('add products to your cart')) return;
    this.mark(this.addingToCart, productId, true);
    this.cart.addToCart(productId).subscribe({
      next: (res) => {
        this.toast.success(res.message || 'Product added to your cart');
        this.mark(this.addingToCart, productId, false);
        onDone?.();
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.mark(this.addingToCart, productId, false);
      },
    });
  }

  toggleWishlist(productId: string, onDone?: () => void): void {
    if (!this.requireLogin('save products to your wishlist')) return;
    const inList = this.wishlist.has(productId);
    this.mark(this.togglingWishlist, productId, true);
    const request = inList ? this.wishlist.remove(productId) : this.wishlist.add(productId);
    request.subscribe({
      next: () => {
        this.toast.success(inList ? 'Removed from your wishlist' : 'Added to your wishlist');
        this.mark(this.togglingWishlist, productId, false);
        onDone?.();
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.mark(this.togglingWishlist, productId, false);
      },
    });
  }

  private requireLogin(action: string): boolean {
    if (this.auth.token) return true;
    this.toast.info(`Please sign in to ${action}`);
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    return false;
  }

  private mark(list: WritableSignal<string[]>, id: string, on: boolean): void {
    list.update((ids) => (on ? [...ids, id] : ids.filter((x) => x !== id)));
  }
}
