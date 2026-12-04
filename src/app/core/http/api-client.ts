import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { environment } from '../../../environments/environment';
import { AuthSession } from '../auth-session/auth-session';
import { ApiErrorFactory } from '../errors/api-error.factory';
import { LocaleService } from '../i18n/locale.service';

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

const LOGOUT_PATH = '/auth/logout';

/** /auth/** routes are public, except logout: no Authorization header and no refresh on them. */
function needsBearer(url: string | undefined): boolean {
  const path = (url ?? '').split('?')[0];
  return !path.startsWith('/auth/') || path === LOGOUT_PATH;
}

/**
 * The only HTTP client of the platform (axios), base URL = environment.apiBaseUrl (the gateway).
 * Interceptors: Accept-Language, Authorization: Bearer, and on 401 ONE refresh (shared by all the
 * waiting requests) then ONE replay; if the refresh fails: local logout and back to the login page.
 * Every error is rejected as an ApiError (code + translated message).
 */
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly session = inject(AuthSession);
  private readonly locale = inject(LocaleService);
  private readonly router = inject(Router);

  readonly http: AxiosInstance = axios.create({ baseURL: environment.apiBaseUrl, timeout: 15000 });

  constructor() {
    this.http.interceptors.request.use((config) => this.beforeRequest(config));
    this.http.interceptors.response.use(
      (response) => response,
      (error: unknown) => this.onError(error),
    );
  }

  private async beforeRequest(
    config: InternalAxiosRequestConfig,
  ): Promise<InternalAxiosRequestConfig> {
    config.headers.set('Accept-Language', this.locale.locale());
    if (!needsBearer(config.url)) return config;

    await this.session.waitForRefresh();
    if (this.session.needsRefresh() && this.session.hasRefreshToken()) {
      await this.session.refresh();
    }
    const token = this.session.currentAccessToken();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    return config;
  }

  private async onError(error: unknown): Promise<never> {
    const axiosError = error as AxiosError;
    const config = axiosError.config as RetriableConfig | undefined;
    const status = axiosError.response?.status;

    if (status === 401 && config && needsBearer(config.url)) {
      if (!config._retried && (await this.session.refresh())) {
        config._retried = true;
        config.headers.set('Authorization', `Bearer ${this.session.currentAccessToken()}`);
        return this.http.request(config);
      }
      await this.endSession();
    }

    const apiError = ApiErrorFactory.from(error, this.locale.locale());
    if (apiError.code === 'AUTH_ACCOUNT_SUSPENDED' && this.session.currentAccessToken()) {
      await this.endSession();
    }
    throw apiError;
  }

  private async endSession(): Promise<void> {
    this.session.clear();
    if (!this.router.url.startsWith('/auth/')) {
      await this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
    }
  }
}
