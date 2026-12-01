export type Role = 'DRIVER' | 'ADMIN';

export type IdentityStatus =
  | 'PENDING_VERIFICATION'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'PENDING_DELETION'
  | 'DELETED';

export type LoginMethod = 'PHONE' | 'EMAIL' | 'GOOGLE';
export type ClientType = 'MOBILE' | 'ADMIN_WEB';
export type Platform = 'ANDROID' | 'IOS' | 'WEB';
export type LocaleCode = 'fr' | 'en';

export interface DeviceInfo {
  clientType: ClientType;
  deviceName?: string;
  platform: Platform;
}

export interface EmailSessionRequest {
  email: string;
  password: string;
  device: DeviceInfo;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface PasswordResetRequestPayload {
  email: string;
  locale: LocaleCode;
}

export interface PasswordResetConfirmPayload {
  token: string;
  newPassword: string;
}

export interface AuthUserSummary {
  id: string;
  role: Role;
  status: IdentityStatus;
}

export interface TokenResponse {
  accessToken: string;
  accessTokenExpiresInSeconds: number;
  refreshToken: string;
  refreshTokenExpiresInSeconds: number;
  tokenType: 'Bearer';
  sessionId: string;
  user: AuthUserSummary;
  newUser: boolean;
}

export interface JwtClaims {
  sub: string;
  iss: string;
  aud: string | string[];
  role: Role;
  status?: IdentityStatus;
  sid?: string;
  exp: number;
  iat?: number;
}