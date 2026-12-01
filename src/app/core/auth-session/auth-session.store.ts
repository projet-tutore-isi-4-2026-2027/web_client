import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthSessionStore {
  private readonly ACCESS_KEY = 'lw_access_token';
  private readonly REFRESH_KEY = 'lw_refresh_token';
  private readonly LOCALE_KEY = 'lw_locale';

  readonly isAuthenticated = signal<boolean>(this.hasValidAdminSession());

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  getLocale(): 'fr' | 'en' {
    return localStorage.getItem(this.LOCALE_KEY) === 'en' ? 'en' : 'fr';
  }

  setLocale(locale: 'fr' | 'en'): void {
    localStorage.setItem(this.LOCALE_KEY, locale);
  }

  saveTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(this.ACCESS_KEY, accessToken);
    localStorage.setItem(this.REFRESH_KEY, refreshToken);
    this.isAuthenticated.set(this.hasValidAdminSession());
  }

  clearSession(): void {
    localStorage.removeItem(this.ACCESS_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    this.isAuthenticated.set(false);
  }

  hasValidAdminSession(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now && payload.role === 'ADMIN';
    } catch {
      return false;
    }
  }
}