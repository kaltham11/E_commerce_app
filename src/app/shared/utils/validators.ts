import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Egyptian mobile numbers: what the Route API accepts. */
export const EGYPT_PHONE = /^01[0125][0-9]{8}$/;

/** At least 6 characters with one letter and one number. */
export const PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

/** Group validator: two controls must hold the same value. */
export function sameAs(first: string, second: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(first)?.value;
    const b = group.get(second)?.value;
    return a && b && a !== b ? { mismatch: true } : null;
  };
}

/** name@domain.tld — Validators.email alone accepts "a@b", which the API rejects. */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
