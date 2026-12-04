import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { ChangePasswordStore } from '../../../application/state/change-password.store';

/** Administrators: 12 characters minimum (PasswordPolicy of identity), 72 bytes maximum (BCrypt). */
const MIN_ADMIN_LENGTH = 12;

function maxUtf8Bytes(max: number) {
  return (control: AbstractControl): ValidationErrors | null =>
    new TextEncoder().encode(String(control.value ?? '')).length > max ? { maxBytes: true } : null;
}

@Component({
  selector: 'app-change-password-page',
  imports: [ReactiveFormsModule, CardModule, PasswordModule, ButtonModule, MessageModule],
  providers: [ChangePasswordStore],
  templateUrl: './change-password.page.html',
})
export class ChangePasswordPage {
  readonly store = inject(ChangePasswordStore);
  readonly minLength = MIN_ADMIN_LENGTH;

  readonly form = inject(FormBuilder).nonNullable.group({
    currentPassword: ['', [Validators.required, Validators.maxLength(72)]],
    newPassword: [
      '',
      [Validators.required, Validators.minLength(MIN_ADMIN_LENGTH), maxUtf8Bytes(72)],
    ],
    confirmation: ['', [Validators.required]],
  });

  get confirmationMismatch(): boolean {
    const { newPassword, confirmation } = this.form.getRawValue();
    return this.form.controls.confirmation.touched && confirmation !== newPassword;
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.confirmationMismatch) {
      this.form.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword } = this.form.getRawValue();
    if (await this.store.submit({ currentPassword, newPassword })) this.form.reset();
  }

  fieldError(field: 'currentPassword' | 'newPassword'): string | null {
    const server = this.store.value().fieldErrors[field];
    if (server) return server;
    const control = this.form.controls[field];
    if (!control.touched || control.valid) return null;
    if (control.hasError('required')) return 'Champ obligatoire.';
    if (control.hasError('minlength')) return `${MIN_ADMIN_LENGTH} caractères minimum.`;
    return '72 octets maximum.';
  }
}
