import { SessionTokens } from '../../../../core/auth-session/session-tokens';
import { AdminCredentials } from './admin-credentials';
import { Locale } from '../../../../core/i18n/locale';
import { PasswordChange } from './password-change';
import { PasswordReset } from './password-reset';

/** Port: the identity service, as the platform uses it. Bound to HttpIdentityApi in identity.routes.ts. */
export abstract class IdentityApi {
  /** POST /auth/admin/login. @throws ApiError */
  abstract loginAdmin(credentials: AdminCredentials): Promise<SessionTokens>;

  /** POST /auth/logout (Bearer). Idempotent. @throws ApiError */
  abstract logout(): Promise<void>;

  /** PUT /identities/me/password (Bearer); the other sessions are revoked. @throws ApiError */
  abstract changePassword(change: PasswordChange): Promise<void>;

  /** POST /auth/password-reset-requests: always 202, whatever the address (nothing is revealed). @throws ApiError */
  abstract requestPasswordReset(email: string, locale: Locale): Promise<void>;

  /** POST /auth/password-resets: every session is revoked by the server. @throws ApiError */
  abstract resetPassword(reset: PasswordReset): Promise<void>;
}
