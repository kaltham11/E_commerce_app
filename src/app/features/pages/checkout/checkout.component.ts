import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { AddressService } from '../../../core/services/address.service';
import { ToastService } from '../../../core/services/toast.service';
import { Address } from '../../../shared/interfaces/api';
import { errorMessage } from '../../../shared/utils/api.utils';
import { EGYPT_PHONE } from '../../../shared/utils/validators';

type Payment = 'cash' | 'online';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly cartService = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly addressService = inject(AddressService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly cart = this.cartService.cart;
  items = computed(() => this.cart()?.products ?? []);
  total = computed(() => this.cart()?.totalPriceAfterDiscount || this.cart()?.totalCartPrice || 0);

  addresses = signal<Address[]>([]);
  selectedAddress = signal<string>('');
  payment = signal<Payment>('cash');
  isLoading = signal(true);
  placing = signal(false);
  errorMsg = signal('');

  form = this.fb.group({
    details: ['', [Validators.required, Validators.minLength(5)]],
    phone: ['', [Validators.required, Validators.pattern(EGYPT_PHONE)]],
    city: ['', [Validators.required]],
    postalCode: [''],
    save: [false],
    addressName: ['Home'],
  });

  ngOnInit(): void {
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (!res.data?.products?.length) this.router.navigate(['/cart']);
      },
      error: () => {
        this.isLoading.set(false);
        this.router.navigate(['/cart']);
      },
    });
    this.addressService.getAddresses().subscribe({ next: (res) => this.addresses.set(res.data) });
  }

  invalid(name: 'details' | 'phone' | 'city'): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  /** picking a saved address: GET /addresses/:id and fill the form with it */
  useAddress(id: string): void {
    this.selectedAddress.set(id);
    this.addressService.getAddress(id).subscribe({
      next: (res) => {
        const a = res.data;
        this.form.patchValue({ details: a.details, phone: a.phone, city: a.city, save: false });
      },
    });
  }

  placeOrder(): void {
    this.errorMsg.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const cartId = this.cartService.cartId();
    if (!cartId) {
      this.errorMsg.set('Your cart is empty');
      return;
    }
    const { details, phone, city, postalCode, save, addressName } = this.form.getRawValue();
    const shippingAddress = { details, phone, city, ...(postalCode ? { postalCode } : {}) };

    if (save) {
      this.addressService
        .addAddress({ name: addressName || 'Home', details, phone, city })
        .subscribe({ error: () => {} });
    }

    this.placing.set(true);
    if (this.payment() === 'cash') {
      this.orders.createCashOrder(cartId, shippingAddress).subscribe({
        next: () => {
          this.cartService.reset();
          this.toast.success('Your order was placed. Pay when it arrives!');
          this.placing.set(false);
          this.router.navigate(['/allorders']);
        },
        error: (err) => this.fail(err),
      });
    } else {
      // Stripe: the API gives a payment page; after paying, Stripe returns to /allorders
      this.orders.checkoutSession(cartId, shippingAddress, window.location.origin).subscribe({
        next: (res) => {
          if (res?.session?.url) {
            window.location.href = res.session.url;
          } else {
            this.fail(null);
          }
        },
        error: (err) => this.fail(err),
      });
    }
  }

  private fail(err: any): void {
    this.errorMsg.set(errorMessage(err, 'Could not place your order, please try again'));
    this.placing.set(false);
  }
}
