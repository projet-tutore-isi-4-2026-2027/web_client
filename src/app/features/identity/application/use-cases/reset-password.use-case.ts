import { Injectable, inject } from '@angular/core';
import { AuthSession } from '../../../../core/auth-session/auth-session';
import { IdentityApi } from '../ports/identity-api';
import { PasswordReset } from '../ports/password-reset';

@Injectable()
export class ResetPasswordUseCase {
  private readonly identity = inject(IdentityApi);
  private readonly session = inject(AuthSession);

  /** Every session is revoked by the server: a local session (if any) is forgotten too. */
  async execute(reset: PasswordReset): Promise<void> {
    await this.identity.resetPassword(reset);
    this.session.clear();
  }
}
