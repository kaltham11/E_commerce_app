import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../interfaces/api';
import { StarsComponent } from '../stars/stars.component';
import { ShopActionsService } from '../../../../core/services/shop-actions.service';
import { WishlistService } from '../../../../core/services/wishlist.service';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, StarsComponent],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  private readonly actions = inject(ShopActionsService);
  private readonly wishlist = inject(WishlistService);

  product = input.required<Product>();

  inWishlist = computed(() => this.wishlist.ids().includes(this.product()._id));
  adding = computed(() => this.actions.addingToCart().includes(this.product()._id));
  toggling = computed(() => this.actions.togglingWishlist().includes(this.product()._id));
  discount = computed(() => {
    const p = this.product();
    return p.priceAfterDiscount ? Math.round(((p.price - p.priceAfterDiscount) / p.price) * 100) : 0;
  });

  addToCart(): void {
    this.actions.addToCart(this.product()._id);
  }

  toggleWishlist(): void {
    this.actions.toggleWishlist(this.product()._id);
  }
}
