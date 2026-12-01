import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NormalizedApiError } from '../../../../../core/errors/error.model';
import { AuthService } from '../../../application/auth.service';

@Injectable()
export class LoginViewModel {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly password = signal('');
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly fieldErrors = signal<Record<string, string>>({});

  readonly resetDialogVisible = signal(false);
  readonly resetEmail = signal('');
  readonly isSendingReset = signal(false);
  readonly resetSuccessMessage = signal<string | null>(null);
  readonly resetErrorMessage = signal<string | null>(null);

  async submitLogin(): Promise<void> {
    this.errorMessage.set(null);
    this.fieldErrors.set({});

    const emailVal = this.email().trim();
    const passwordVal = this.password();

    if (!emailVal || !passwordVal) {
      this.errorMessage.set('Veuillez renseigner votre adresse e-mail et votre mot de passe.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      await this.authService.loginWithEmail(emailVal, passwordVal);
      await this.router.navigate(['/admin/users']);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec de la connexion.');
      this.fieldErrors.set(apiErr.fieldErrors || {});
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openResetDialog(): void {
    this.resetEmail.set(this.email().trim());
    this.resetSuccessMessage.set(null);
    this.resetErrorMessage.set(null);
    this.resetDialogVisible.set(true);
  }

  closeResetDialog(): void {
    this.resetDialogVisible.set(false);
  }

  async submitPasswordResetRequest(): Promise<void> {
    this.resetErrorMessage.set(null);
    this.resetSuccessMessage.set(null);

    const targetEmail = this.resetEmail().trim();
    if (!targetEmail) {
      this.resetErrorMessage.set('Veuillez saisir votre adresse e-mail.');
      return;
    }

    this.isSendingReset.set(true);
    try {
      await this.authService.requestPasswordReset(targetEmail);
      this.resetSuccessMessage.set(
        'Si un compte administrateur actif correspond à cette adresse, un lien de réinitialisation vient d’être envoyé.'
      );
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.resetErrorMessage.set(apiErr.message || 'Impossible d’envoyer la demande.');
    } finally {
      this.isSendingReset.set(false);
    }
  }
}