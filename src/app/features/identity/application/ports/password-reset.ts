/** POST /auth/password-resets: token of the e-mailed link and the new password. */
export interface PasswordReset {
  token: string;
  newPassword: string;
}
