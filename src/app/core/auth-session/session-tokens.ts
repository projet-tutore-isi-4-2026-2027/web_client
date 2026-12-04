/** Tokens returned by every login and by the refresh (AuthTokensResponse, without the transport fields). */
export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresInSeconds: number;
  refreshTokenExpiresInSeconds: number;
  userId: string;
  role: 'DRIVER' | 'ADMIN';
}
