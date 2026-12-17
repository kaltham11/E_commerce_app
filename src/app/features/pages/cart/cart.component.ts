import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { CartItem } from '../../../shared/interfaces/api';
import { errorMessage } from '../../../shared/utils/api.utils';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly cart = this.cartService.cart;
  items = computed(() => this.cart()?.products ?? []);
  subtotal = computed(() => this.cart()?.totalCartPrice ?? 0);
  total = computed(() => this.cart()?.totalPriceAfterDiscount || this.subtotal());
  itemsCount = computed(() => this.items().reduce((sum, i) => sum + i.count, 0));
  shipping = computed(() => (this.subtotal() >= 500 || !this.items().length ? 0 : 50));

  isLoading = signal(true);
  busy = signal<string[]>([]); // product ids being updated
  clearing = signal(false);
  coupon = new FormControl('', { nonNullable: true });
  applyingCoupon = signal(false);

  ngOnInit(): void {
    this.cartService.getCart().subscribe({
      next: () => this.isLoading.set(false),
      // 404 = this user has no cart yet: show the empty state
      error: () => {
        this.cartService.reset();
        this.isLoading.set(false);
      },
    });
  }

  isBusy(item: CartItem): boolean {
    return this.busy().includes(item.product._id);
  }

  updateCount(item: CartItem, count: number): void {
    if (count < 1) return this.remove(item);
    if (count > item.product.quantity) {
      this.toast.error(`Only ${item.product.quantity} pieces in stock`);
      return;
    }
    this.track(item, this.cartService.updateCount(item.product._id, count), 'Quantity updated');
  }

  remove(item: CartItem): void {
    this.track(item, this.cartService.removeItem(item.product._id), 'Product removed from your cart');
  }

  clearCart(): void {
    if (!confirm('Remove all products from your cart?')) return;
    this.clearing.set(true);
    this.cartService.clearCart().subscribe({
      next: () => {
        this.toast.success('Your cart is empty now');
        this.clearing.set(false);
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.clearing.set(false);
      },
    });
  }

  applyCoupon(): void {
    const name = this.coupon.value.trim();
    if (!name) return;
    this.applyingCoupon.set(true);
    this.cartService.applyCoupon(name).subscribe({
      next: () => {
        this.toast.success('Coupon applied');
        this.applyingCoupon.set(false);
      },
      error: (err) => {
        this.toast.error(errorMessage(err, 'This coupon is not valid'));
        this.applyingCoupon.set(false);
      },
    });
  }

  private track(item: CartItem, request: ReturnType<CartService['removeItem']>, message: string): void {
    const id = item.product._id;
    this.busy.update((ids) => [...ids, id]);
    request.subscribe({
      next: () => {
        this.toast.success(message);
        this.busy.update((ids) => ids.filter((x) => x !== id));
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.busy.update((ids) => ids.filter((x) => x !== id));
      },
    });
  }
}
