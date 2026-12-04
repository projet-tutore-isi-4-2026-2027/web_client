/** Body of POST /auth/admin/login. */
export interface AdminLoginRequestDto {
  email: string;
  password: string;
  deviceName?: string;
}

/** Body of PUT /identities/me/password. */
export interface ChangePasswordRequestDto {
  currentPassword: string;
  newPassword: string;
}

/** Body of POST /auth/password-reset-requests. */
export interface PasswordResetRequestDto {
  email: string;
  locale: 'fr' | 'en';
}

/** Body of POST /auth/password-resets. */
export interface PasswordResetDto {
  token: string;
  newPassword: string;
}
