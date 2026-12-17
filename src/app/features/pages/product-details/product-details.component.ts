import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { ReviewService } from '../../../core/services/review.service';
import { ShopActionsService } from '../../../core/services/shop-actions.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product, Review } from '../../../shared/interfaces/api';
import { errorMessage } from '../../../shared/utils/api.utils';
import { StarsComponent } from '../../../shared/components/ui/stars/stars.component';
import { ProductCardComponent } from '../../../shared/components/ui/product-card/product-card.component';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, DatePipe, StarsComponent, ProductCardComponent],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent {
  private readonly catalog = inject(CatalogService);
  private readonly reviewService = inject(ReviewService);
  private readonly actions = inject(ShopActionsService);
  private readonly wishlist = inject(WishlistService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  /** the :id route param (withComponentInputBinding) */
  id = input.required<string>();

  product = signal<Product | null>(null);
  related = signal<Product[]>([]);
  reviews = signal<Review[]>([]);
  isLoading = signal(true);
  notFound = signal(false);
  activeImage = signal('');
  quantity = signal(1);
  tab = signal<'details' | 'reviews'>('details');

  // review form
  myRating = signal(5);
  myText = signal('');
  editingId = signal<string | null>(null);
  savingReview = signal(false);

  readonly userId = this.auth.userId;
  readonly isLoggedIn = this.auth.isLoggedIn;
  inWishlist = computed(() => this.wishlist.ids().includes(this.id()));
  adding = computed(() => this.actions.addingToCart().includes(this.id()));
  myReview = computed(() => this.reviews().find((r) => r.user._id === this.userId()));

  constructor() {
    // reload whenever the id changes (clicking a related product)
    effect(() => {
      const id = this.id();
      untracked(() => this.load(id));
    });
  }

  private load(id: string): void {
    this.isLoading.set(true);
    this.notFound.set(false);
    this.quantity.set(1);
    this.catalog.getProduct(id).subscribe({
      next: (res) => {
        this.product.set(res.data);
        this.activeImage.set(res.data.imageCover);
        this.isLoading.set(false);
        this.catalog
          .getProducts({ 'category[in]': res.data.category._id, limit: 6 })
          .subscribe({ next: (r) => this.related.set(r.data.filter((p) => p._id !== id).slice(0, 5)) });
      },
      error: () => {
        this.notFound.set(true);
        this.isLoading.set(false);
      },
    });
    this.loadReviews();
  }

  loadReviews(): void {
    this.reviewService.getProductReviews(this.id()).subscribe({ next: (res) => this.reviews.set(res.data) });
  }

  changeQty(step: number): void {
    const max = this.product()?.quantity ?? 99;
    this.quantity.update((q) => Math.min(max, Math.max(1, q + step)));
  }

  /** POST cart adds one piece; if the user picked more we then PUT the wanted count */
  addToCart(): void {
    const qty = this.quantity();
    this.actions.addToCart(this.id(), () => {
      if (qty > 1) {
        const existing = this.cart.cart()?.products.find((p) => (p.product?._id ?? p.product) === this.id());
        const count = (existing?.count ?? 1) - 1 + qty;
        this.cart.updateCount(this.id(), count).subscribe({ error: () => {} });
      }
    });
  }

  toggleWishlist(): void {
    this.actions.toggleWishlist(this.id());
  }

  // ---------- reviews (create / update / delete) ----------
  startEdit(review: Review): void {
    this.editingId.set(review._id);
    this.myRating.set(review.rating);
    this.myText.set(review.review);
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.myRating.set(5);
    this.myText.set('');
  }

  saveReview(): void {
    const text = this.myText().trim();
    if (!text) {
      this.toast.error('Please write a few words about the product');
      return;
    }
    this.savingReview.set(true);
    const editing = this.editingId();
    const request = editing
      ? this.reviewService.updateReview(editing, text, this.myRating())
      : this.reviewService.createReview(this.id(), text, this.myRating());
    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Your review was updated' : 'Thanks for your review!');
        this.savingReview.set(false);
        this.cancelEdit();
        this.loadReviews();
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.savingReview.set(false);
      },
    });
  }

  deleteReview(review: Review): void {
    if (!confirm('Delete your review?')) return;
    this.reviewService.deleteReview(review._id).subscribe({
      next: () => {
        this.toast.success('Review deleted');
        this.loadReviews();
      },
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }
}
