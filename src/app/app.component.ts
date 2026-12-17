import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './core/layout/navbar/navbar.component';
import { FooterComponent } from './core/layout/footer/footer.component';
import { ToastComponent } from './shared/components/ui/toast/toast.component';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { WishlistService } from './core/services/wishlist.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  title = 'ecommerce-app';
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);

  ngOnInit(): void {
    // a registered user coming back: load the cart and wishlist counters for the navbar
    if (this.auth.token) {
      this.cart.getCart().subscribe({ error: () => {} });
      this.wishlist.getWishlist().subscribe({ error: () => {} });
      if (!this.auth.userId()) this.auth.verifyToken().subscribe({ error: () => {} });
    }
  }
}
