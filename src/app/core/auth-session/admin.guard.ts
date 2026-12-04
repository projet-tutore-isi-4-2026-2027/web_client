import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSession } from './auth-session';

/** Pages of the platform: only with an administration token (aud lightway-admin, role ADMIN). */
export const adminGuard: CanActivateFn = async (_route, state) => {
  const session = inject(AuthSession);
  const router = inject(Router);
  if (await session.ensureAdminSession()) return true;
  session.clear();
  return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl: state.url } });
};
