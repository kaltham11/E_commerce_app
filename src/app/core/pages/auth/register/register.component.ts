import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';
import { errorMessage } from '../../../../shared/utils/api.utils';
import { EGYPT_PHONE, EMAIL, PASSWORD, sameAs } from '../../../../shared/utils/validators';

type Field = 'name' | 'email' | 'phone' | 'password' | 'rePassword';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  isLoading = signal(false);
  errorMsg = signal('');

  registerForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      email: ['', [Validators.required, Validators.email, Validators.pattern(EMAIL)]],
      phone: ['', [Validators.required, Validators.pattern(EGYPT_PHONE)]],
      password: ['', [Validators.required, Validators.pattern(PASSWORD)]],
      rePassword: ['', [Validators.required]],
      terms: [false, [Validators.requiredTrue]],
    },
    { validators: [sameAs('password', 'rePassword')] },
  );

  invalid(name: Field | 'terms'): boolean {
    const c = this.registerForm.controls[name];
    return c.invalid && c.touched;
  }

  get mismatch(): boolean {
    return this.registerForm.hasError('mismatch') && this.registerForm.controls.rePassword.touched;
  }

  onSubmit(): void {
    this.errorMsg.set('');
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.isLoading.set(true);
    const { terms, ...data } = this.registerForm.getRawValue();
    this.auth.signUp(data).subscribe({
      next: (res) => {
        // the API logs the new user in right away
        this.auth.saveSession(res.token, res.user);
        this.toast.success('Your account was created. Welcome to FreshCart!');
        this.isLoading.set(false);
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.errorMsg.set(errorMessage(err));
        this.isLoading.set(false);
      },
    });
  }
}
