import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Login / register / forgot password: only for visitors. */
export const guestGuard: CanActivateFn = () => {
  return inject(AuthService).token ? inject(Router).parseUrl('/home') : true;
};
