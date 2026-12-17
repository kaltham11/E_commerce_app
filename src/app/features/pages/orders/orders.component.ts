import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../shared/interfaces/api';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe],
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  isLoading = signal(true);
  openId = signal<string | null>(null);

  ngOnInit(): void {
    // coming back from Stripe the cart was emptied on the server: refresh the counter
    this.cart.getCart().subscribe({ error: () => this.cart.reset() });

    // orders are fetched by user id, which we get from GET auth/verifyToken
    const userId$ = this.auth.userId()
      ? of(this.auth.userId())
      : this.auth.verifyToken().pipe(map((res) => res?.decoded?.id as string));

    userId$.pipe(switchMap((id) => this.orderService.getUserOrders(id))).subscribe({
      next: (orders) => {
        const sorted = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        this.orders.set(sorted);
        if (sorted.length) this.openId.set(sorted[0]._id);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  toggle(id: string): void {
    this.openId.update((open) => (open === id ? null : id));
  }

  itemsCount(order: Order): number {
    return order.cartItems.reduce((sum, i) => sum + i.count, 0);
  }
}
