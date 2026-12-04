import { Routes } from '@angular/router';
import { guestGuard } from '../../core/auth-session/guest.guard';
import { IdentityApi } from './application/ports/identity-api';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case';
import { LoginAdminUseCase } from './application/use-cases/login-admin.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RequestPasswordResetUseCase } from './application/use-cases/request-password-reset.use-case';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case';
import { HttpIdentityApi } from './infrastructure/api/http-identity-api';

/** Port -> adapter, and the use cases of the context. */
const IDENTITY_PROVIDERS = [
  { provide: IdentityApi, useClass: HttpIdentityApi },
  LoginAdminUseCase,
  LogoutUseCase,
  ChangePasswordUseCase,
  RequestPasswordResetUseCase,
  ResetPasswordUseCase,
];

const pending = (title: string, description: string) => ({
  loadComponent: () =>
    import('./presentation/pages/pending-feature/pending-feature.page').then(
      (m) => m.PendingFeaturePage,
    ),
  data: { title, description },
});

/** /auth/**: pages reachable without a session. */
export const IDENTITY_PUBLIC_ROUTES: Routes = [
  {
    path: '',
    providers: IDENTITY_PROVIDERS,
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./presentation/pages/login/login.page').then((m) => m.LoginPage),
      },
      {
        path: 'logout',
        loadComponent: () =>
          import('./presentation/pages/logout/logout.page').then((m) => m.LogoutPage),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./presentation/pages/forgot-password/forgot-password.page').then(
            (m) => m.ForgotPasswordPage,
          ),
      },
      {
        // Opened from the e-mailed link (RESET_LINK_BASE_URL of identity), with ?token=...
        path: 'reset-password',
        loadComponent: () =>
          import('./presentation/pages/reset-password/reset-password.page').then(
            (m) => m.ResetPasswordPage,
          ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'login' },
    ],
  },
];

/** /admin/identity/**: pages of the platform (adminGuard on the parent route). */
export const IDENTITY_ADMIN_ROUTES: Routes = [
  {
    path: '',
    providers: IDENTITY_PROVIDERS,
    children: [
      {
        path: 'password',
        loadComponent: () =>
          import('./presentation/pages/change-password/change-password.page').then(
            (m) => m.ChangePasswordPage,
          ),
      },
      // TODO "endpoint backend absent": administration of the identities
      {
        path: 'identities',
        ...pending(
          'Identités',
          'Consultation, recherche, suspension, réactivation et changement de rôle des identités : aucun endpoint d’administration dans identity pour l’instant.',
        ),
      },
      {
        path: 'security-events',
        ...pending(
          'Journal de sécurité',
          'Le journal des événements de sécurité n’est pas encore exposé par identity.',
        ),
      },
      {
        path: 'devices',
        ...pending(
          'Appareils connectés',
          'La liste et la révocation des sessions (appareils) ne sont pas encore exposées par identity.',
        ),
      },
      { path: '', pathMatch: 'full', redirectTo: 'password' },
    ],
  },
];
