import { Routes } from '@angular/router';
import { adminGuard } from './core/auth-session/admin.guard';
import { AdminLayoutComponent } from './core/layout/admin-layout.component';

/** Each context is loaded on demand; its routes file binds its ports to their adapters. */
export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/identity/identity.routes').then((m) => m.IDENTITY_PUBLIC_ROUTES),
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: 'accounts',
        loadChildren: () =>
          import('./features/accounts/accounts.routes').then((m) => m.ACCOUNTS_ROUTES),
      },
      {
        path: 'identity',
        loadChildren: () =>
          import('./features/identity/identity.routes').then((m) => m.IDENTITY_ADMIN_ROUTES),
      },
      { path: 'profile', redirectTo: 'accounts/me', pathMatch: 'full' },
      { path: '', redirectTo: 'accounts', pathMatch: 'full' },
    ],
  },
  { path: 'login', redirectTo: 'auth/login', pathMatch: 'full' },
  // Short address of the reset link (the query parameters, ?token=..., are kept)
  { path: 'reset-password', redirectTo: 'auth/reset-password', pathMatch: 'full' },
  { path: '**', redirectTo: 'admin' },
];
