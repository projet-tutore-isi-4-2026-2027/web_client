import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);

  // En-tête Accept-Language appliqué sur toutes les requêtes (Section 5.1)
  let processedReq = req.clone({
    setHeaders: {
      'Accept-Language': localStorage.getItem('lw_locale') || 'fr'
    }
  });

  // Routes ouvertes sans Authorization Bearer (Section 5.1)
  const isPublicRoute =
    req.url.includes('/api/v1/auth/') ||
    req.url.includes('/.well-known/jwks.json') ||
    req.url.includes('/health/');

  if (isPublicRoute) {
    return next(processedReq);
  }

  const token = authService.getAccessToken();
  if (token) {
    processedReq = addTokenHeader(processedReq, token);
  }

  return next(processedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && error.error?.code === 'AUTH_TOKEN_EXPIRED') {
        return handle401Expired(processedReq, next, authService);
      }
      return throwError(() => error);
    })
  );
};

function addTokenHeader(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
}

function handle401Expired(request: HttpRequest<unknown>, next: HttpHandlerFn, authService: AuthService) {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshTokens().pipe(
      switchMap((tokenResponse) => {
        isRefreshing = false;
        refreshTokenSubject.next(tokenResponse.accessToken);
        return next(addTokenHeader(request, tokenResponse.accessToken));
      }),
      catchError((err) => {
        isRefreshing = false;
        authService.clearSessionAndRedirect();
        return throwError(() => err);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter((token): token is string => token !== null),
      take(1),
      switchMap((newToken) => next(addTokenHeader(request, newToken)))
    );
  }
}