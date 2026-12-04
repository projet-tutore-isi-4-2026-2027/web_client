import { Injectable, inject } from '@angular/core';
import { AuthSession } from '../../../../core/auth-session/auth-session';
import { IdentityApi } from '../ports/identity-api';

@Injectable()
export class LogoutUseCase {
  private readonly identity = inject(IdentityApi);
  private readonly session = inject(AuthSession);

  /** Closes the session on the server when possible; the tokens are always forgotten locally. */
  async execute(): Promise<void> {
    try {
      if (this.session.currentAccessToken() || this.session.hasRefreshToken()) {
        await this.identity.logout();
      }
    } catch {
      // Expired token, server down...: the local logout is enough (the access token dies within 15 min)
    } finally {
      this.session.clear();
    }
  }
}
