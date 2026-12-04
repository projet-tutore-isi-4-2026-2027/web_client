import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSession } from './auth-session';

/** Login page: an administrator already connected goes straight to the platform. */
export const guestGuard: CanActivateFn = async () => {
  const session = inject(AuthSession);
  const router = inject(Router);
  return (await session.ensureAdminSession()) ? router.createUrlTree(['/admin']) : true;
};
