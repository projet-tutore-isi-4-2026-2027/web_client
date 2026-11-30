import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import {
  AuthTokenResponse,
  ConfirmPasswordResetRequest,
  LoginRequest,
  PasswordResetRequest
} from './auth.models';

const ACCESS_TOKEN_KEY = 'lw_access_token';
const REFRESH_TOKEN_KEY = 'lw_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = '/api/v1/auth';

  login(email: string, password: string): Observable<AuthTokenResponse> {
    const body: LoginRequest = { email, password };
    return this.http.post<AuthTokenResponse>(`${this.baseUrl}/login`, body).pipe(
      tap((response) => this.storeTokens(response))
    );
  }

  requestPasswordReset(email: string): Observable<unknown> {
    const body: PasswordResetRequest = { email };
    return this.http.post<unknown>(`${this.baseUrl}/password-reset-requests`, body);
  }

  confirmPasswordReset(token: string, newPassword: string): Observable<unknown> {
    const body: ConfirmPasswordResetRequest = { token, newPassword };
    return this.http.post<unknown>(`${this.baseUrl}/password-resets`, body);
  }

  refreshTokens(): Observable<AuthTokenResponse> {
    const refreshToken = this.getRefreshToken();
    return this.http
      .post<AuthTokenResponse>(`${this.baseUrl}/refresh`, { refreshToken })
      .pipe(tap((response) => this.storeTokens(response)));
  }

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  decodeAccessToken(): { sub?: string } | null {
    const token = this.getAccessToken();
    if (!token) {
      return null;
    }

    try {
      const payload = token.split('.')[1];
      if (!payload) {
        return null;
      }

      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const decoded = decodeURIComponent(
        Array.from(atob(padded), (character) =>
          `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`
        ).join('')
      );

      return JSON.parse(decoded) as { sub?: string };
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return Boolean(this.getAccessToken());
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  logout(): void {
    this.clearSessionAndRedirect();
  }

  clearSessionAndRedirect(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  private storeTokens(response: AuthTokenResponse): void {
    localStorage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, response.refreshToken);
  }
}
