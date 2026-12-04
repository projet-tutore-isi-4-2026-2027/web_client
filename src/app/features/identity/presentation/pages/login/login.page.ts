import { Component, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { LoginStore } from '../../../application/state/login.store';
import { BrowserName } from '../../components/browser-name';
import { LogoComponent } from '../../../../../core/ui/logo.component';

@Component({
  selector: 'app-login-page',
  imports: [
    LogoComponent,
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  providers: [LoginStore],
  templateUrl: './login.page.html',
})
export class LoginPage {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(LoginStore);
  /** ?reset=done after a successful password reset. */
  readonly reset = input<string>();

  // Same constraints as AdminLoginRequest on the server
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(72)]],
  });

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    if (await this.store.login({ email, password, deviceName: BrowserName.current() })) {
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(returnUrl?.startsWith('/admin') ? returnUrl : '/admin');
    }
  }

  fieldError(field: 'email' | 'password'): string | null {
    const server = this.store.value().fieldErrors[field];
    if (server) return server;
    const control = this.form.controls[field];
    if (!control.touched || control.valid) return null;
    if (control.hasError('required')) return 'Champ obligatoire.';
    if (control.hasError('email')) return 'Adresse e-mail invalide.';
    return 'Trop long.';
  }
}
