import { Injectable, inject } from '@angular/core';
import { AuthTokensMapper } from '../../../../core/auth-session/auth-tokens.mapper';
import { AuthTokensResponse } from '../../../../core/auth-session/auth-tokens-response';
import { SessionTokens } from '../../../../core/auth-session/session-tokens';
import { ApiClient } from '../../../../core/http/api-client';
import { AdminCredentials } from '../../application/ports/admin-credentials';
import { IdentityApi } from '../../application/ports/identity-api';
import { Locale } from '../../../../core/i18n/locale';
import { PasswordChange } from '../../application/ports/password-change';
import { PasswordReset } from '../../application/ports/password-reset';
import { PasswordResetDto, PasswordResetRequestDto } from './identity.dto';
import { IdentityMapper } from './identity.mapper';

/**
 * Adapter of IdentityApi on the gateway (/api/v1/auth/**, /api/v1/identities/**).
 * The refresh (POST /auth/tokens/refresh) is done by core/auth-session: the interceptor needs it before
 * this lazy context is loaded.
 */
@Injectable()
export class HttpIdentityApi extends IdentityApi {
  private readonly api = inject(ApiClient);

  async loginAdmin(credentials: AdminCredentials): Promise<SessionTokens> {
    const { data } = await this.api.http.post<AuthTokensResponse>(
      '/auth/admin/login',
      IdentityMapper.toLoginRequest(credentials),
    );
    return AuthTokensMapper.toSession(data);
  }

  async logout(): Promise<void> {
    await this.api.http.post('/auth/logout');
  }

  async changePassword(change: PasswordChange): Promise<void> {
    await this.api.http.put(
      '/identities/me/password',
      IdentityMapper.toChangePasswordRequest(change),
    );
  }

  async requestPasswordReset(email: string, locale: Locale): Promise<void> {
    const body: PasswordResetRequestDto = { email, locale };
    await this.api.http.post('/auth/password-reset-requests', body);
  }

  async resetPassword(reset: PasswordReset): Promise<void> {
    const body: PasswordResetDto = { token: reset.token, newPassword: reset.newPassword };
    await this.api.http.post('/auth/password-resets', body);
  }
}
