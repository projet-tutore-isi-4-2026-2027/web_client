import { Component, OnInit, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { ResetPasswordStore } from '../../../application/state/reset-password.store';
import { LogoComponent } from '../../../../../core/ui/logo.component';
import { IllustrationComponent } from '../../../../../core/ui/illustration.component';

/** 8 for every account; the server asks 12 for administrators (AUTH_WEAK_PASSWORD otherwise). */
const MIN_LENGTH = 8;

/** /auth/reset-password?token=...: page opened from the e-mailed link (RESET_LINK_BASE_URL of identity). */
@Component({
  selector: 'app-reset-password-page',
  imports: [
    LogoComponent,
    IllustrationComponent,
    ReactiveFormsModule,
    RouterLink,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  providers: [ResetPasswordStore],
  templateUrl: './reset-password.page.html',
})
export class ResetPasswordPage implements OnInit {
  private readonly router = inject(Router);
  readonly store = inject(ResetPasswordStore);
  /** Query parameter ?token= (withComponentInputBinding). */
  readonly token = input<string>();

  readonly form = inject(FormBuilder).nonNullable.group({
    newPassword: [
      '',
      [Validators.required, Validators.minLength(MIN_LENGTH), Validators.maxLength(72)],
    ],
    confirmation: ['', [Validators.required]],
  });

  ngOnInit(): void {
    if (!this.token()) this.store.markLinkInvalid();
  }

  get confirmationMismatch(): boolean {
    const { newPassword, confirmation } = this.form.getRawValue();
    return this.form.controls.confirmation.touched && confirmation !== newPassword;
  }

  async submit(): Promise<void> {
    const token = this.token();
    if (!token || this.form.invalid || this.confirmationMismatch) {
      this.form.markAllAsTouched();
      return;
    }
    if (await this.store.submit({ token, newPassword: this.form.getRawValue().newPassword })) {
      await this.router.navigate(['/auth/login'], { queryParams: { reset: 'done' } });
    }
  }

  passwordError(): string | null {
    const server = this.store.value().fieldErrors['newPassword'];
    if (server) return server;
    const control = this.form.controls.newPassword;
    if (!control.touched || control.valid) return null;
    if (control.hasError('required')) return 'Champ obligatoire.';
    if (control.hasError('minlength'))
      return `${MIN_LENGTH} caractères minimum (12 pour un administrateur).`;
    return '72 caractères maximum.';
  }
}
