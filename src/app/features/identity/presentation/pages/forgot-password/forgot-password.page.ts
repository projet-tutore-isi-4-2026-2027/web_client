import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { ForgotPasswordStore } from '../../../application/state/forgot-password.store';
import { LogoComponent } from '../../../../../core/ui/logo.component';
import { IllustrationComponent } from '../../../../../core/ui/illustration.component';

/** /auth/forgot-password: asks for a reset link. The answer never says whether the address exists. */
@Component({
  selector: 'app-forgot-password-page',
  imports: [
    LogoComponent,
    IllustrationComponent,
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    ButtonModule,
    MessageModule,
  ],
  providers: [ForgotPasswordStore],
  templateUrl: './forgot-password.page.html',
})
export class ForgotPasswordPage {
  readonly store = inject(ForgotPasswordStore);

  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    void this.store.submit(this.form.getRawValue().email);
  }

  emailError(): string | null {
    const server = this.store.value().fieldErrors['email'];
    if (server) return server;
    const control = this.form.controls.email;
    if (!control.touched || control.valid) return null;
    return control.hasError('required') ? 'Champ obligatoire.' : 'Adresse e-mail invalide.';
  }
}
