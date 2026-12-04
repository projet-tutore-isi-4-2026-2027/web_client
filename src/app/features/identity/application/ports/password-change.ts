/** PUT /identities/me/password: the new password may be identical to the current one. */
export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
}
