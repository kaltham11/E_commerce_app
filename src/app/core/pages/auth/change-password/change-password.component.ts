import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { errorMessage } from '../../../../shared/utils/api.utils';
import { PASSWORD, sameAs } from '../../../../shared/utils/validators';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  isLoading = signal(false);
  errorMsg = signal('');

  form = this.fb.group(
    {
      currentPassword: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.pattern(PASSWORD)]],
      rePassword: ['', [Validators.required]],
    },
    { validators: [sameAs('password', 'rePassword')] },
  );

  invalid(name: 'currentPassword' | 'password' | 'rePassword'): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  submit(): void {
    this.errorMsg.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    this.auth.changePassword(this.form.getRawValue()).subscribe({
      next: (res) => {
        // the old token stops working: the API gives us a new one
        if (res?.token) this.auth.setToken(res.token);
        if (res?.user) this.auth.setUser(res.user);
        this.toast.success('Password updated successfully');
        this.form.reset();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(errorMessage(err));
        this.isLoading.set(false);
      },
    });
  }
}
