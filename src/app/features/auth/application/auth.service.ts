import { Injectable, signal } from '@angular/core';
import { identityApi } from '../../../core/http/axios.client';
import {
  EmailSessionRequest,
  JwtClaims,
  LocaleCode,
  PasswordResetConfirmPayload,
  PasswordResetRequestPayload,
  TokenResponse
} from './auth.model';

const ACCESS_TOKEN_KEY = 'lw_access_token';
const REFRESH_TOKEN_KEY = 'lw_refresh_token';
const LOCALE_KEY = 'lw_locale';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentClaims = signal<JwtClaims | null>(this.readValidClaims());

  isAuthenticated(): boolean {
    return this.isAuthenticatedAdmin();
  }

  isAuthenticatedAdmin(): boolean {
    const claims = this.readValidClaims();
    this.currentClaims.set(claims);
    return claims !== null;
  }

  getCurrentAdminId(): string | null {
    return this.readValidClaims()?.sub ?? null;
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getLocale(): LocaleCode {
    const saved = localStorage.getItem(LOCALE_KEY);
    return saved === 'en' ? 'en' : 'fr';
  }

  setLocale(locale: LocaleCode): void {
    localStorage.setItem(LOCALE_KEY, locale);
  }

  async loginWithEmail(email: string, password: string): Promise<TokenResponse> {
    const payload: EmailSessionRequest = {
      email: email.trim().toLowerCase(),
      password,
      device: {
        clientType: 'ADMIN_WEB',
        deviceName: this.detectBrowserName(),
        platform: 'WEB'
      }
    };

    const { data } = await identityApi.post<TokenResponse>('/api/v1/auth/email-sessions', payload);

    const claims = this.decodeAndValidateAdminJwt(data.accessToken);
    if (!claims) {
      throw {
        status: 403,
        code: 'AUTH_ADMIN_CLIENT_FORBIDDEN',
        message: 'Le jeton reçu ne dispose pas des droits ADMIN_WEB requis.',
        fieldErrors: {}
      };
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
    this.currentClaims.set(claims);
    return data;
  }

  async requestPasswordReset(email: string): Promise<void> {
    const payload: PasswordResetRequestPayload = {
      email: email.trim().toLowerCase(),
      locale: this.getLocale()
    };
    await identityApi.post('/api/v1/auth/password-reset-requests', payload);
  }

  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    const payload: PasswordResetConfirmPayload = { token, newPassword };
    await identityApi.post('/api/v1/auth/password-resets', payload);
  }

  async logout(): Promise<void> {
    try {
      if (this.getAccessToken()) {
        await identityApi.delete('/api/v1/sessions/current');
      }
    } finally {
      this.clearSession();
    }
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.currentClaims.set(null);
  }

  private readValidClaims(): JwtClaims | null {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) return null;
    return this.decodeAndValidateAdminJwt(token);
  }

  private decodeAndValidateAdminJwt(token: string): JwtClaims | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const claims = JSON.parse(atob(padded)) as JwtClaims;

      const nowSeconds = Math.floor(Date.now() / 1000);
      if (!claims.exp || claims.exp <= nowSeconds) return null;
      if (claims.role !== 'ADMIN') return null;

      const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
      if (!audiences.includes('lightway-admin')) return null;

      return claims;
    } catch {
      return null;
    }
  }

  private detectBrowserName(): string {
    if (typeof navigator === 'undefined') return 'Admin Web';
    const ua = navigator.userAgent;
    if (ua.includes('Edg/')) return 'Microsoft Edge';
    if (ua.includes('Chrome/')) return 'Google Chrome';
    if (ua.includes('Firefox/')) return 'Mozilla Firefox';
    if (ua.includes('Safari/')) return 'Apple Safari';
    return 'Navigateur Web';
  }
}