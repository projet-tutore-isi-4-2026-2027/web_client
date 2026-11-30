import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/auth/auth.guard';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: 'users',
        loadComponent: () => import('./features/admin/users-list.component').then(m => m.UsersListComponent)
      },
      {
        path: 'security-events',
        loadComponent: () => import('./features/admin/security-events.component').then(m => m.SecurityEventsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/admin/admin-profile.component').then(m => m.AdminProfileComponent)
      },
      { path: '', redirectTo: 'users', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];