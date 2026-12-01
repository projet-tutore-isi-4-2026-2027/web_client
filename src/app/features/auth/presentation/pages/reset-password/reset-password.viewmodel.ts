import { Injectable, inject, signal } from '@angular/core';
import { NormalizedApiError } from '../../../../../core/errors/error.model';
import { AuthService } from '../../../application/auth.service';

@Injectable()
export class ResetPasswordViewModel {
  private readonly authService = inject(AuthService);

  readonly token = signal('');
  readonly newPassword = signal('');
  readonly isSubmitting = signal(false);
  readonly isDone = signal(false);
  readonly errorMessage = signal<string | null>(null);

  initToken(tokenFromQuery: string | null): void {
    this.token.set(tokenFromQuery?.trim() ?? '');
  }

  async submitReset(): Promise<void> {
    this.errorMessage.set(null);

    if (!this.token()) {
      this.errorMessage.set('Lien de réinitialisation invalide (jeton manquant).');
      return;
    }

    const pwd = this.newPassword();
    if (pwd.length < 8 || pwd.length > 128) {
      this.errorMessage.set('Le nouveau mot de passe doit contenir entre 8 et 128 caractères.');
      return;
    }

    this.isSubmitting.set(true);
    try {
      await this.authService.confirmPasswordReset(this.token(), pwd);
      this.isDone.set(true);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Le lien de réinitialisation est invalide ou a expiré.');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}