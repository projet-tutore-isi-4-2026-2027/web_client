import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { environment } from '../../../environments/environment';
import { TokenResponse } from '../../features/auth/application/auth.model';
import { BackendProblemDetail } from '../errors/error.model';
import { normalizeAxiosError } from '../errors/error.normalizer';

const ACCESS_TOKEN_KEY = 'lw_access_token';
const REFRESH_TOKEN_KEY = 'lw_refresh_token';
const LOCALE_KEY = 'lw_locale';

const PUBLIC_AUTH_PATHS = [
  '/api/v1/auth/email-sessions',
  '/api/v1/auth/password-reset-requests',
  '/api/v1/auth/password-resets',
  '/api/v1/auth/token-refreshes'
];

let isRefreshing = false;
let refreshSubscribers: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function onRefreshed(newToken: string): void {
  refreshSubscribers.forEach((sub) => sub.resolve(newToken));
  refreshSubscribers = [];
}

function onRefreshFailed(err: unknown): void {
  refreshSubscribers.forEach((sub) => sub.reject(err));
  refreshSubscribers = [];
}

function clearStoredSession(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
    window.location.href = '/login';
  }
}

function attachInterceptors(instance: AxiosInstance): AxiosInstance {
  // 1. Intercepteur de requête : Accept-Language + Authorization Bearer
  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const locale = localStorage.getItem(LOCALE_KEY) || 'fr';
    config.headers.set('Accept-Language', locale);

    const url = config.url || '';
    const isPublic = PUBLIC_AUTH_PATHS.some((path) => url.includes(path));

    if (!isPublic) {
      const token = localStorage.getItem(ACCESS_TOKEN_KEY);
      if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return config;
  });

  // 2. Intercepteur de réponse : verrou de rafraîchissement + normalisation RFC 9457
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      const status: number | undefined = error.response?.status;
      const problem: BackendProblemDetail | undefined = error.response?.data;
      const code = problem?.code;
      const url = originalRequest?.url || '';
      const isPublic = PUBLIC_AUTH_PATHS.some((path) => url.includes(path));

      // Cas 401 AUTH_TOKEN_EXPIRED : rafraîchissement unique (section 11.3)
      if (status === 401 && code === 'AUTH_TOKEN_EXPIRED' && !isPublic && !originalRequest._retry) {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
          clearStoredSession();
          return Promise.reject(normalizeAxiosError(error));
        }

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            refreshSubscribers.push({
              resolve: (newToken: string) => {
                originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
                resolve(instance(originalRequest));
              },
              reject: (err: unknown) => reject(normalizeAxiosError(err))
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const { data } = await axios.post<TokenResponse>(
            `${environment.identityUrl}/api/v1/auth/token-refreshes`,
            { refreshToken },
            { headers: { 'Accept-Language': localStorage.getItem(LOCALE_KEY) || 'fr' } }
          );

          localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
          localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);

          isRefreshing = false;
          onRefreshed(data.accessToken);

          originalRequest.headers.set('Authorization', `Bearer ${data.accessToken}`);
          return instance(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;
          onRefreshFailed(refreshError);
          clearStoredSession();
          return Promise.reject(normalizeAxiosError(refreshError));
        }
      }

      // Compte suspendu ou jeton invalide/révoqué
      if ((status === 401 && !isPublic) || code === 'AUTH_ACCOUNT_SUSPENDED') {
        clearStoredSession();
      }

      return Promise.reject(normalizeAxiosError(error));
    }
  );

  return instance;
}

export const identityApi: AxiosInstance = attachInterceptors(
  axios.create({
    baseURL: environment.identityUrl,
    timeout: 15000
  })
);

export const accountsApi: AxiosInstance = attachInterceptors(
  axios.create({
    baseURL: environment.accountsUrl,
    timeout: 15000
  })
);