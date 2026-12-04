import { Injectable, inject } from '@angular/core';
import { AuthSession } from '../../../../core/auth-session/auth-session';
import { ApiErrorFactory } from '../../../../core/errors/api-error.factory';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { AdminCredentials } from '../ports/admin-credentials';
import { IdentityApi } from '../ports/identity-api';

@Injectable()
export class LoginAdminUseCase {
  private readonly identity = inject(IdentityApi);
  private readonly session = inject(AuthSession);
  private readonly locale = inject(LocaleService);

  /** @throws ApiError (server codes, or SESSION_NOT_ADMIN if the token is not an administration token) */
  async execute(credentials: AdminCredentials): Promise<void> {
    const tokens = await this.identity.loginAdmin({
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
      deviceName: credentials.deviceName?.slice(0, 100),
    });
    if (!this.session.start(tokens)) {
      throw ApiErrorFactory.clientSide('SESSION_NOT_ADMIN', 403, this.locale.locale());
    }
  }
}
