import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { DialogModule } from 'primeng/dialog';
import { AuthService } from '../../core/auth/auth.service';
import { mapApiErrorMessage } from '../../core/auth/auth.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
    DialogModule
  ],
  template: `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f4f6f9; padding: 1rem;">
      <p-card [style]="{ width: '100%', maxWidth: '420px' }">
        <ng-template #title>
          <div style="text-align: center;">
            <i class="pi pi-shield" style="font-size: 2rem; color: var(--p-primary-color);"></i>
            <h2 style="margin: 0.5rem 0 0;">LightWay Cameroon</h2>
            <p style="margin: 0.25rem 0 0; font-size: 0.9rem; font-weight: normal; color: #64748b;">
              Espace d'administration
            </p>
          </div>
        </ng-template>

        <form (ngSubmit)="onSubmit()" style="display: flex; flex-direction: column; gap: 1.25rem; margin-top: 1rem;">
          @if (errorMessage()) {
            <p-message severity="error" [text]="errorMessage()!" />
          }

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label for="email" style="font-weight: 600; font-size: 0.9rem;">Adresse e-mail</label>
            <input
              pInputText
              id="email"
              name="email"
              type="email"
              [(ngModel)]="email"
              placeholder="admin@lightway.cm"
              required
              fluid />
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <label for="password" style="font-weight: 600; font-size: 0.9rem;">Mot de passe</label>
              <a
                href="javascript:void(0)"
                (click)="openForgotDialog()"
                style="font-size: 0.82rem; color: var(--p-primary-color); text-decoration: none;">
                Mot de passe oublié ?
              </a>
            </div>
            <p-password
              inputId="password"
              name="password"
              [(ngModel)]="password"
              [feedback]="false"
              [toggleMask]="true"
              placeholder="••••••••"
              required
              fluid />
          </div>

          <p-button
            type="submit"
            label="Se connecter"
            icon="pi pi-sign-in"
            [loading]="loading()"
            [disabled]="!email.trim() || !password"
            fluid />
        </form>
      </p-card>
    </div>

    <!-- Modale Mot de passe oublié (POST /api/v1/auth/password-reset-requests) -->
    <p-dialog header="Réinitialiser le mot de passe" [(visible)]="forgotVisible" [modal]="true" [style]="{ width: '400px' }">
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        @if (forgotSuccess()) {
          <p-message
            severity="success"
            text="Si cette adresse correspond à un compte actif, un lien de réinitialisation valable 30 minutes vient d'être envoyé." />
        } @else {
          <p style="margin: 0; font-size: 0.9rem; color: #475569;">
            Saisissez votre adresse e-mail administrateur pour recevoir un lien de réinitialisation.
          </p>
          <input pInputText type="email" [(ngModel)]="forgotEmail" placeholder="admin@lightway.cm" fluid />
        }
      </div>
      <ng-template #footer>
        <p-button label="Fermer" severity="secondary" (onClick)="forgotVisible = false" />
        @if (!forgotSuccess()) {
          <p-button
            label="Envoyer le lien"
            [loading]="forgotLoading()"
            [disabled]="!forgotEmail.trim()"
            (onClick)="sendResetLink()" />
        }
      </ng-template>
    </p-dialog>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  forgotVisible = false;
  forgotEmail = '';
  forgotLoading = signal(false);
  forgotSuccess = signal(false);

  onSubmit(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/admin/users']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(mapApiErrorMessage(err));
      }
    });
  }

  openForgotDialog(): void {
    this.forgotEmail = this.email;
    this.forgotSuccess.set(false);
    this.forgotVisible = true;
  }

  sendResetLink(): void {
    this.forgotLoading.set(true);
    this.authService.requestPasswordReset(this.forgotEmail.trim()).subscribe({
      next: () => {
        this.forgotLoading.set(false);
        this.forgotSuccess.set(true);
      },
      error: () => {
        this.forgotLoading.set(false);
        this.forgotSuccess.set(true);
      }
    });
  }
}