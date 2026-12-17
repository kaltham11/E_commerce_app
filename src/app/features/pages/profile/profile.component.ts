import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AddressService } from '../../../core/services/address.service';
import { ToastService } from '../../../core/services/toast.service';
import { Address, User } from '../../../shared/interfaces/api';
import { errorMessage } from '../../../shared/utils/api.utils';
import { EGYPT_PHONE, EMAIL } from '../../../shared/utils/validators';

/** My account: update my data (PUT users/updateMe) and manage my addresses. */
@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly addressService = inject(AddressService);
  private readonly toast = inject(ToastService);

  readonly user = this.auth.currentUser;
  addresses = signal<Address[]>([]);
  savingProfile = signal(false);
  savingAddress = signal(false);
  showAddressForm = signal(false);
  removing = signal<string | null>(null);

  profileForm = this.fb.group({
    name: [this.user()?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.user()?.email ?? '', [Validators.required, Validators.email, Validators.pattern(EMAIL)]],
    phone: [this.user()?.phone ?? '', [Validators.required, Validators.pattern(EGYPT_PHONE)]],
  });

  addressForm = this.fb.group({
    name: ['', [Validators.required]],
    details: ['', [Validators.required, Validators.minLength(5)]],
    phone: ['', [Validators.required, Validators.pattern(EGYPT_PHONE)]],
    city: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.addressService.getAddresses().subscribe({ next: (res) => this.addresses.set(res.data) });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.savingProfile.set(true);
    const data = this.profileForm.getRawValue();
    this.auth.updateMe(data).subscribe({
      next: (res) => {
        this.auth.setUser({ ...this.user(), ...(res?.user ?? data) } as User);
        this.toast.success('Your information was updated');
        this.savingProfile.set(false);
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.savingProfile.set(false);
      },
    });
  }

  addAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.savingAddress.set(true);
    this.addressService.addAddress(this.addressForm.getRawValue()).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.toast.success('Address added');
        this.addressForm.reset();
        this.showAddressForm.set(false);
        this.savingAddress.set(false);
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.savingAddress.set(false);
      },
    });
  }

  removeAddress(address: Address): void {
    if (!confirm(`Delete the address "${address.name}"?`)) return;
    this.removing.set(address._id);
    this.addressService.removeAddress(address._id).subscribe({
      next: (res) => {
        this.addresses.set(res.data);
        this.toast.success('Address deleted');
        this.removing.set(null);
      },
      error: (err) => {
        this.toast.error(errorMessage(err));
        this.removing.set(null);
      },
    });
  }

  bad(form: 'profile' | 'address', name: string): boolean {
    const c = form === 'profile' ? this.profileForm.get(name) : this.addressForm.get(name);
    return !!c && c.invalid && c.touched;
  }
}
