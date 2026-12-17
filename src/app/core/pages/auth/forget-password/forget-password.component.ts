import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { errorMessage } from '../../../../shared/utils/api.utils';
import { PASSWORD, sameAs } from '../../../../shared/utils/validators';

/**
 * Three steps, one endpoint each:
 * 1) email      -> POST auth/forgotPasswords (the API emails a 6 digit code)
 * 2) code       -> POST auth/verifyResetCode
 * 3) new pass   -> PUT  auth/resetPassword
 */
@Component({
  selector: 'app-forget-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forget-password.component.html',
  styleUrl: './forget-password.component.scss',
})
export class ForgetPasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  step = signal<1 | 2 | 3>(1);
  isLoading = signal(false);
  errorMsg = signal('');

  emailForm = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  codeForm = this.fb.group({ resetCode: ['', [Validators.required, Validators.pattern(/^\d{4,6}$/)]] });
  passwordForm = this.fb.group(
    {
      newPassword: ['', [Validators.required, Validators.pattern(PASSWORD)]],
      rePassword: ['', [Validators.required]],
    },
    { validators: [sameAs('newPassword', 'rePassword')] },
  );

  sendEmail(): void {
    if (this.emailForm.invalid) return this.emailForm.markAllAsTouched();
    this.run(this.auth.forgotPassword(this.emailForm.getRawValue().email), (res) => {
      this.toast.success(res?.message || 'Reset code sent to your email');
      this.step.set(2);
    });
  }

  verifyCode(): void {
    if (this.codeForm.invalid) return this.codeForm.markAllAsTouched();
    this.run(this.auth.verifyResetCode(this.codeForm.getRawValue().resetCode.trim()), () => {
      this.step.set(3);
    });
  }

  resetPassword(): void {
    if (this.passwordForm.invalid) return this.passwordForm.markAllAsTouched();
    const email = this.emailForm.getRawValue().email;
    this.run(this.auth.resetPassword(email, this.passwordForm.getRawValue().newPassword), () => {
      this.toast.success('Password changed. Please sign in with your new password.');
      this.router.navigate(['/login']);
    });
  }

  resend(): void {
    this.codeForm.reset();
    this.sendEmail();
  }

  private run(request: ReturnType<AuthService['forgotPassword']>, done: (res: any) => void): void {
    this.errorMsg.set('');
    this.isLoading.set(true);
    request.subscribe({
      next: (res) => {
        this.isLoading.set(false);
        done(res);
      },
      error: (err) => {
        this.errorMsg.set(errorMessage(err));
        this.isLoading.set(false);
      },
    });
  }
}
