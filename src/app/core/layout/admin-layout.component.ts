import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { AuthSession } from '../auth-session/auth-session';
import { LogoComponent } from '../ui/logo.component';

interface NavItem {
  link: string;
  icon: string;
  label: string;
}

/** Frame of the platform. Knows no context: only links to their routes and the session of core. */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AvatarModule, LogoComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  private readonly session = inject(AuthSession);

  readonly role = computed(() => this.session.claims()?.role ?? null);
  readonly userId = this.session.userId;

  readonly navigation: NavItem[] = [
    { link: '/admin/accounts', icon: 'pi pi-users', label: 'Comptes' },
    { link: '/admin/identity/identities', icon: 'pi pi-id-card', label: 'Identités' },
    {
      link: '/admin/identity/security-events',
      icon: 'pi pi-history',
      label: 'Journal de sécurité',
    },
    { link: '/admin/accounts/me', icon: 'pi pi-user-edit', label: 'Mon profil' },
    { link: '/admin/identity/password', icon: 'pi pi-lock', label: 'Mot de passe' },
    { link: '/admin/identity/devices', icon: 'pi pi-desktop', label: 'Appareils connectés' },
  ];
}
