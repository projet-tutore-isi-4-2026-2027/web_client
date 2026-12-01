import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/auth/auth.guard';
import { AdminLayoutComponent } from './core/layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/presentation/pages/login/login.page').then(m => m.LoginComponent)
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/presentation/pages/reset-password.page').then(m => m.ResetPasswordComponent)
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: 'users',
        loadComponent: () => import('./features/identities/presentation/pages/users-list.page').then(m => m.UsersListComponent)
      },
      {
        path: 'security-events',
        loadComponent: () => import('./features/identities/presentation/pages/security-events.page').then(m => m.SecurityEventsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/accounts/presentation/pages/admin-profile.page').then(m => m.AdminProfileComponent)
      },
      { path: '', redirectTo: 'users', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];