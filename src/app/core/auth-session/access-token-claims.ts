/** Claims of the access token issued by identity (RS256, 15 minutes). */
export interface AccessTokenClaims {
  sub: string;
  role: 'DRIVER' | 'ADMIN';
  sid: string;
  aud: string | string[];
  iss: string;
  iat: number;
  exp: number;
  jti: string;
}
