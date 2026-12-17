import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../../core/services/wishlist.service';
import { ShopActionsService } from '../../../core/services/shop-actions.service';
import { Product } from '../../../shared/interfaces/api';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent implements OnInit {
  private readonly wishlist = inject(WishlistService);
  private readonly actions = inject(ShopActionsService);

  products = signal<Product[]>([]);
  isLoading = signal(true);
  // hide a product as soon as it leaves the wishlist (the ids signal is updated by the service)
  visible = computed(() => this.products().filter((p) => this.wishlist.ids().includes(p._id)));

  ngOnInit(): void {
    this.wishlist.getWishlist().subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  isAdding(id: string): boolean {
    return this.actions.addingToCart().includes(id);
  }

  isRemoving(id: string): boolean {
    return this.actions.togglingWishlist().includes(id);
  }

  remove(product: Product): void {
    this.actions.toggleWishlist(product._id);
  }

  addToCart(product: Product): void {
    this.actions.addToCart(product._id);
  }

  moveToCart(product: Product): void {
    this.actions.addToCart(product._id, () => this.actions.toggleWishlist(product._id));
  }
}
