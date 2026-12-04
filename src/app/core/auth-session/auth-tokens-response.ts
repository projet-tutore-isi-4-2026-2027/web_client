/** Body of POST /auth/admin/login and POST /auth/tokens/refresh (identity). */
export interface AuthTokensResponse {
  tokenType: 'Bearer';
  accessToken: string;
  accessTokenExpiresInSeconds: number;
  refreshToken: string;
  refreshTokenExpiresInSeconds: number;
  user: { id: string; role: 'DRIVER' | 'ADMIN' };
  newUser: boolean;
}
