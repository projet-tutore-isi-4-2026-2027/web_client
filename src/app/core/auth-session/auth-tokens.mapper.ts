import { AuthTokensResponse } from './auth-tokens-response';
import { SessionTokens } from './session-tokens';

export class AuthTokensMapper {
  static toSession(response: AuthTokensResponse): SessionTokens {
    return {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      accessTokenExpiresInSeconds: response.accessTokenExpiresInSeconds,
      refreshTokenExpiresInSeconds: response.refreshTokenExpiresInSeconds,
      userId: response.user.id,
      role: response.user.role,
    };
  }
}
