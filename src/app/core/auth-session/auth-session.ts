import { Injectable, computed, inject, signal } from '@angular/core';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { AccessTokenClaims } from './access-token-claims';
import { AccessTokenDecoder } from './access-token-decoder';
import { AuthTokensMapper } from './auth-tokens.mapper';
import { AuthTokensResponse } from './auth-tokens-response';
import { SessionTokens } from './session-tokens';
import { LocaleService } from '../i18n/locale.service';

const REFRESH_TOKEN_KEY = 'lw_refresh_token';
const ADMIN_AUDIENCE = 'lightway-admin';
/** Refresh a little before the expiry, so that a request never leaves with a dying token. */
const EXPIRY_MARGIN_SECONDS = 20;

/**
 * Tokens of the connected administrator (architecture 22.6): access token in memory only,
 * refresh token in sessionStorage (closing the tab logs out). ONE refresh at a time: concurrent
 * callers wait for the same promise.
 */
@Injectable({ providedIn: 'root' })
export class AuthSession {
  private readonly locale = inject(LocaleService);
  private readonly accessToken = signal<string | null>(null);
  private refreshInFlight: Promise<boolean> | null = null;

  readonly claims = computed<AccessTokenClaims | null>(() => {
    const token = this.accessToken();
    return token ? AccessTokenDecoder.decode(token) : null;
  });

  /** The access token is an administration token: aud = lightway-admin and role = ADMIN. */
  readonly isAdmin = computed(() => AuthSession.isAdminToken(this.claims()));
  readonly userId = computed(() => this.claims()?.sub ?? null);

  static isAdminToken(claims: AccessTokenClaims | null): boolean {
    if (!claims) return false;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    return claims.role === 'ADMIN' && audiences.includes(ADMIN_AUDIENCE);
  }

  /** Stores the tokens of a login. @returns false (and stores nothing) if they are not administration tokens. */
  start(tokens: SessionTokens): boolean {
    if (!AuthSession.isAdminToken(AccessTokenDecoder.decode(tokens.accessToken))) return false;
    this.store(tokens);
    return true;
  }

  /** Local logout: both tokens are forgotten. */
  clear(): void {
    this.accessToken.set(null);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  hasRefreshToken(): boolean {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY) !== null;
  }

  /** Access token to send, or null. */
  currentAccessToken(): string | null {
    return this.accessToken();
  }

  /** True when there is no usable access token (absent or about to expire). */
  needsRefresh(): boolean {
    const claims = this.claims();
    return !claims || claims.exp - EXPIRY_MARGIN_SECONDS <= Math.floor(Date.now() / 1000);
  }

  /** Resolves when the refresh in progress (if any) is over. */
  async waitForRefresh(): Promise<void> {
    if (this.refreshInFlight) await this.refreshInFlight;
  }

  /** Used by the guard: a valid administration session, refreshing it if needed (page reload, expiry). */
  async ensureAdminSession(): Promise<boolean> {
    if (this.isAdmin() && !this.needsRefresh()) return true;
    if (!this.hasRefreshToken()) return false;
    return (await this.refresh()) && this.isAdmin();
  }

  /**
   * POST /auth/tokens/refresh, never more than one at a time. The refresh token is single-use: both tokens
   * are replaced. Any failure ends the session locally (401 AUTH_SESSION_*, 403 suspended, 409, network...).
   */
  refresh(): Promise<boolean> {
    this.refreshInFlight ??= this.doRefresh().finally(() => (this.refreshInFlight = null));
    return this.refreshInFlight;
  }

  private async doRefresh(): Promise<boolean> {
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return false;
    try {
      // Plain axios, NOT the API client: no Authorization header and no interceptor loop
      const { data } = await axios.post<AuthTokensResponse>(
        `${environment.apiBaseUrl}/auth/tokens/refresh`,
        { refreshToken },
        { headers: { 'Accept-Language': this.locale.locale() }, timeout: 15000 },
      );
      const tokens = AuthTokensMapper.toSession(data);
      if (!AuthSession.isAdminToken(AccessTokenDecoder.decode(tokens.accessToken))) {
        this.clear();
        return false;
      }
      this.store(tokens);
      return true;
    } catch {
      this.clear();
      return false;
    }
  }

  private store(tokens: SessionTokens): void {
    this.accessToken.set(tokens.accessToken);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}
