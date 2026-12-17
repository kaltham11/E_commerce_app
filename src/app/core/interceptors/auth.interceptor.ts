import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';

// Every request to the Route API goes through here:
// 1) it adds the "token" header (that is the header name this API expects)
// 2) if the server says the token is invalid/expired (401), the user is logged out
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const cart = inject(CartService);
  const wishlist = inject(WishlistService);
  const token = auth.token;

  const isOurApi = req.url.startsWith(environment.baseUrl);
  const request = token && isOurApi ? req.clone({ setHeaders: { token } }) : req;

  return next(request).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && token && isOurApi) {
        cart.reset();
        wishlist.reset();
        auth.logOut();
      }
      return throwError(() => err);
    }),
  );
};
