import { Component, ElementRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { CatalogService } from '../../services/catalog.service';
import { Category } from '../../../shared/interfaces/api';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ReactiveFormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly auth = inject(AuthService);
  private readonly catalog = inject(CatalogService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);

  readonly user = this.auth.currentUser;
  readonly isLoggedIn = this.auth.isLoggedIn;
  readonly cartCount = this.cartService.count;
  readonly wishlistCount = this.wishlistService.count;

  mobileOpen = signal(false);
  accountOpen = signal(false);
  categoriesOpen = signal(false);
  categories = signal<Category[]>([]);
  keyword = new FormControl('', { nonNullable: true });

  ngOnInit(): void {
    this.catalog.getCategories().subscribe({ next: (res) => this.categories.set(res.data) });
  }

  search(): void {
    const keyword = this.keyword.value.trim();
    this.mobileOpen.set(false);
    this.router.navigate(['/products'], { queryParams: keyword ? { keyword } : {} });
  }

  closeMenus(): void {
    this.mobileOpen.set(false);
    this.accountOpen.set(false);
    this.categoriesOpen.set(false);
  }

  onDocumentClick(e: MouseEvent): void {
    if (!this.host.nativeElement.contains(e.target as Node)) {
      this.accountOpen.set(false);
      this.categoriesOpen.set(false);
    }
  }

  logOut(): void {
    this.closeMenus();
    this.cartService.reset();
    this.wishlistService.reset();
    this.auth.logOut();
  }
}
