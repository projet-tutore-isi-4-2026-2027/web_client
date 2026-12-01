import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { AccountProfile } from '../../features/accounts/application/account.model';
import { AccountService } from '../../features/accounts/application/account.service';
import { AuthService } from '../../features/auth/application/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ButtonModule,
    AvatarModule,
    TagModule
  ],
  template: `
    <div style="display: flex; min-height: 100vh; background: #f8fafc;">
      <!-- Barre latérale -->
      <aside style="width: 260px; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; justify-content: space-between; padding: 1.5rem 1rem; flex-shrink: 0;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0 0.5rem 1.5rem; border-bottom: 1px solid #1e293b;">
            <i class="pi pi-shield" style="font-size: 1.6rem; color: #38bdf8;"></i>
            <div>
              <div style="font-weight: 700; font-size: 1.05rem;">LightWay Admin</div>
              <div style="font-size: 0.75rem; color: #94a3b8;">Cameroon</div>
            </div>
          </div>

          <nav style="display: flex; flex-direction: column; gap: 0.4rem; margin-top: 1.5rem;">
            <a
              routerLink="/admin/users"
              routerLinkActive="active-link"
              class="nav-item">
              <i class="pi pi-users"></i>
              <span>Comptes & Identités</span>
            </a>

            <a
              routerLink="/admin/security-events"
              routerLinkActive="active-link"
              class="nav-item">
              <i class="pi pi-history"></i>
              <span>Journal de sécurité</span>
            </a>

            <a
              routerLink="/admin/profile"
              routerLinkActive="active-link"
              class="nav-item">
              <i class="pi pi-user-edit"></i>
              <span>Mon profil & Sessions</span>
            </a>
          </nav>
        </div>

        <div style="border-top: 1px solid #1e293b; padding-top: 1rem;">
          <p-button
            label="Déconnexion"
            icon="pi pi-sign-out"
            severity="danger"
            [text]="true"
            (onClick)="logout()"
            fluid />
        </div>
      </aside>

      <!-- Zone principale -->
      <div style="flex: 1; display: flex; flex-direction: column; min-width: 0;">
        <header style="height: 64px; background: #ffffff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: flex-end; padding: 0 2rem; gap: 1rem;">
          @if (account()) {
            <div style="text-align: right;">
              <div style="font-weight: 600; font-size: 0.9rem; color: #0f172a;">
                {{ account()!.firstName || 'Administrateur' }} {{ account()!.lastName || '' }}
              </div>
              <p-tag [value]="account()!.role" severity="info" />
            </div>
            @if (photoUrl()) {
              <p-avatar [image]="photoUrl()!" shape="circle" size="large" />
            } @else {
              <p-avatar icon="pi pi-user" shape="circle" size="large" />
            }
          } @else {
            <span style="font-size: 0.85rem; color: #64748b;">Session Administrateur</span>
            <p-avatar icon="pi pi-shield" shape="circle" />
          }
        </header>

        <main style="padding: 1.5rem 2rem; flex: 1;">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      color: #cbd5e1;
      text-decoration: none;
      font-size: 0.95rem;
      transition: background 0.15s, color 0.15s;
    }
    .nav-item:hover {
      background: #1e293b;
      color: #f8fafc;
    }
    .active-link {
      background: #1e293b !important;
      color: #ffffff !important;
      font-weight: 600;
    }
  `]
})
export class AdminLayoutComponent implements OnInit {
  private readonly accountService = inject(AccountService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly account = signal<AccountProfile | null>(null);
  readonly photoUrl = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      const profile = await this.accountService.getMyProfile();
      this.account.set(profile);
      this.photoUrl.set(this.accountService.resolvePhotoUrl(profile.photoUrl));
    } catch {
      // Garde l'affichage par défaut si le service accounts n'est pas encore démarré
    }
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigate(['/login']);
  }
}