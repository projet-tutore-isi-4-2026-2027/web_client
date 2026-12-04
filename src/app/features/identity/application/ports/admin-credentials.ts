/** What the administrator types on the login page (POST /auth/admin/login). */
export interface AdminCredentials {
  email: string;
  password: string;
  /** Name kept with the session (100 characters max). */
  deviceName?: string;
}
