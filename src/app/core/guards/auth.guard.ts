import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Pages for registered users only (cart, wishlist, orders...). Visitors go to login. */
export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return inject(AuthService).token
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
