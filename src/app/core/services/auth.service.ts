import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../../shared/interfaces/api';

const API = environment.baseUrl + 'v1/';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // the logged-in user, shared by the whole app (navbar, orders, reviews...)
  readonly currentUser = signal<User | null>(this.read<User>('user'));
  readonly userId = signal<string>(this.read<string>('userId') ?? '');
  readonly isLoggedIn = computed(() => !!this.currentUser());

  get token(): string | null {
    return this.isBrowser ? localStorage.getItem('token') : null;
  }

  // ---------- Authentication ----------
  signUp(data: object): Observable<any> {
    return this.http.post(API + 'auth/signup', data);
  }

  signIn(data: object): Observable<any> {
    return this.http.post(API + 'auth/signin', data);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(API + 'auth/forgotPasswords', { email });
  }

  verifyResetCode(resetCode: string): Observable<any> {
    return this.http.post(API + 'auth/verifyResetCode', { resetCode });
  }

  resetPassword(email: string, newPassword: string): Observable<any> {
    return this.http.put(API + 'auth/resetPassword', { email, newPassword });
  }

  /** Asks the server who owns the token: gives us the user id (needed for orders). */
  verifyToken(): Observable<any> {
    return this.http.get(API + 'auth/verifyToken').pipe(
      tap((res: any) => {
        const id = res?.decoded?.id;
        if (id && this.isBrowser) {
          localStorage.setItem('userId', id);
          this.userId.set(id);
        }
      }),
    );
  }

  // ---------- Logged user ----------
  changePassword(data: { currentPassword: string; password: string; rePassword: string }): Observable<any> {
    return this.http.put(API + 'users/changeMyPassword', data);
  }

  updateMe(data: { name: string; email: string; phone: string }): Observable<any> {
    return this.http.put(API + 'users/updateMe/', data);
  }

  // ---------- Session ----------
  saveSession(token: string, user: User): void {
    if (!this.isBrowser) return;
    localStorage.setItem('token', token);
    this.setUser(user);
    this.verifyToken().subscribe({ error: () => {} });
  }

  setUser(user: User): void {
    if (!this.isBrowser) return;
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUser.set(user);
  }

  setToken(token: string): void {
    if (this.isBrowser) localStorage.setItem('token', token);
  }

  clearSession(): void {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userId');
    }
    this.currentUser.set(null);
    this.userId.set('');
  }

  logOut(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  private read<T>(key: string): T | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return raw as unknown as T;
    }
  }
}
