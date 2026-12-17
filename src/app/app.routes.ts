import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { AuthLayoutComponent } from './core/layout/auth-layout/auth-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // ---------- visitors only ----------
  {
    path: '',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        title: 'Sign In | FreshCart',
        loadComponent: () =>
          import('./core/pages/auth/login/login.component').then((c) => c.LoginComponent),
      },
      {
        path: 'register',
        title: 'Sign Up | FreshCart',
        loadComponent: () =>
          import('./core/pages/auth/register/register.component').then((c) => c.RegisterComponent),
      },
      {
        path: 'forget-password',
        title: 'Forgot Password | FreshCart',
        loadComponent: () =>
          import('./core/pages/auth/forget-password/forget-password.component').then(
            (c) => c.ForgetPasswordComponent,
          ),
      },
    ],
  },

  // ---------- everyone (visitor + registered) ----------
  {
    path: 'home',
    title: 'FreshCart',
    loadComponent: () => import('./features/pages/home/home.component').then((c) => c.HomeComponent),
  },
  {
    path: 'products',
    title: 'Products | FreshCart',
    loadComponent: () =>
      import('./features/pages/products/products.component').then((c) => c.ProductsComponent),
  },
  {
    path: 'products/:id',
    title: 'Product | FreshCart',
    loadComponent: () =>
      import('./features/pages/product-details/product-details.component').then(
        (c) => c.ProductDetailsComponent,
      ),
  },
  {
    path: 'categories',
    title: 'Categories | FreshCart',
    loadComponent: () =>
      import('./features/pages/categories/categories.component').then((c) => c.CategoriesComponent),
  },
  {
    path: 'categories/:id',
    title: 'Category | FreshCart',
    loadComponent: () =>
      import('./features/pages/category-details/category-details.component').then(
        (c) => c.CategoryDetailsComponent,
      ),
  },
  {
    path: 'brands',
    title: 'Brands | FreshCart',
    loadComponent: () => import('./features/pages/brands/brands.component').then((c) => c.BrandsComponent),
  },
  {
    path: 'brands/:id',
    title: 'Brand | FreshCart',
    loadComponent: () =>
      import('./features/pages/brand-details/brand-details.component').then(
        (c) => c.BrandDetailsComponent,
      ),
  },

  // ---------- registered users only ----------
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'cart',
        title: 'Cart | FreshCart',
        loadComponent: () => import('./features/pages/cart/cart.component').then((c) => c.CartComponent),
      },
      {
        path: 'wishlist',
        title: 'Wishlist | FreshCart',
        loadComponent: () =>
          import('./features/pages/wishlist/wishlist.component').then((c) => c.WishlistComponent),
      },
      {
        path: 'checkout',
        title: 'Checkout | FreshCart',
        loadComponent: () =>
          import('./features/pages/checkout/checkout.component').then((c) => c.CheckoutComponent),
      },
      {
        // Stripe sends the user back here after an online payment
        path: 'allorders',
        title: 'My Orders | FreshCart',
        loadComponent: () => import('./features/pages/orders/orders.component').then((c) => c.OrdersComponent),
      },
      {
        path: 'profile',
        title: 'My Account | FreshCart',
        loadComponent: () =>
          import('./features/pages/profile/profile.component').then((c) => c.ProfileComponent),
      },
      {
        path: 'change-password',
        title: 'Change Password | FreshCart',
        loadComponent: () =>
          import('./core/pages/auth/change-password/change-password.component').then(
            (c) => c.ChangePasswordComponent,
          ),
      },
    ],
  },

  {
    path: '**',
    title: 'Page not found | FreshCart',
    loadComponent: () =>
      import('./core/pages/not-found/not-found.component').then((c) => c.NotFoundComponent),
  },
];
