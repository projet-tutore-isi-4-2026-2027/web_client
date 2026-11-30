import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { AdminAccount } from '../../layout/admin-layout.component';
import { mapApiErrorMessage } from '../../core/auth/auth.models';

export interface ActiveSessionItem {
  id: string;
  clientType: string;
  platform: string;
  deviceName: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  current: boolean;
}

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    CardModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ButtonModule,
    AvatarModule,
    TableModule,
    TagModule
  ],
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 1.5rem;">
        <!-- Carte 1 : Informations personnelles & Photo (accounts :8082) -->
        <p-card header="Informations du profil" subheader="Service accounts (:8082) & stockage photo MinIO">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
            @if (account()?.photoUrl) {
              <p-avatar [image]="account()!.photoUrl!" shape="circle" size="xlarge" />
            } @else {
              <p-avatar icon="pi pi-user" shape="circle" size="xlarge" />
            }

            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              <input
                #fileInput
                type="file"
                accept="image/jpeg,image/png,image/webp"
                (change)="onPhotoSelected($event)"
                style="display: none;" />
              <p-button
                label="Changer la photo"
                icon="pi pi-upload"
                size="small"
                [loading]="photoLoading()"
                (onClick)="fileInput.click()" />
              @if (account()?.photoUrl) {
                <p-button
                  label="Supprimer"
                  icon="pi pi-trash"
                  size="small"
                  severity="danger"
                  [outlined]="true"
                  [loading]="photoLoading()"
                  (onClick)="deletePhoto()" />
              }
            </div>
          </div>

          <form (ngSubmit)="saveProfile()" style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Prénom</label>
              <input pInputText type="text" [(ngModel)]="firstName" name="firstName" fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Nom</label>
              <input pInputText type="text" [(ngModel)]="lastName" name="lastName" fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Langue préférée (Accept-Language)</label>
              <p-select
                [options]="localeOptions"
                [(ngModel)]="locale"
                name="locale"
                optionLabel="label"
                optionValue="value"
                fluid />
            </div>

            <p-button
              type="submit"
              label="Enregistrer le profil"
              icon="pi pi-check"
              [loading]="profileSaving()" />
          </form>
        </p-card>

        <!-- Carte 2 : Changement de mot de passe (identity :8081) -->
        <p-card header="Sécurité du mot de passe" subheader="PUT /api/v1/identities/me/password (conserve la session courante)">
          <form (ngSubmit)="changePassword()" style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Mot de passe actuel</label>
              <p-password
                [(ngModel)]="currentPassword"
                name="currentPassword"
                [feedback]="false"
                [toggleMask]="true"
                fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Nouveau mot de passe (8 à 128 caractères)</label>
              <p-password
                [(ngModel)]="newPassword"
                name="newPassword"
                [toggleMask]="true"
                fluid />
            </div>

            <p-button
              type="submit"
              label="Mettre à jour le mot de passe"
              icon="pi pi-lock"
              [loading]="passwordSaving()"
              [disabled]="!currentPassword || newPassword.length < 8 || newPassword.length > 128" />
          </form>
        </p-card>
      </div>

      <!-- Carte 3 : Appareils et sessions actives (identity :8081) -->
      <p-card header="Mes sessions actives" subheader="Liste des appareils connectés à ce compte administrateur">
        <div style="display: flex; justify-content: flex-end; margin-bottom: 1rem;">
          <p-button
            label="Déconnecter tous les autres appareils"
            icon="pi pi-shield"
            severity="danger"
            [outlined]="true"
            size="small"
            [disabled]="sessions().length <= 1"
            (onClick)="revokeOtherSessions()" />
        </div>

        <p-table [value]="sessions()" [loading]="sessionsLoading()" styleClass="p-datatable-sm">
          <ng-template #header>
            <tr>
              <th>Appareil & Plateforme</th>
              <th>Client</th>
              <th>Adresse IP</th>
              <th>Dernière activité</th>
              <th style="text-align: right;">Action</th>
            </tr>
          </ng-template>

          <ng-template #body let-s>
            <tr>
              <td>
                <div style="font-weight: 600;">{{ s.deviceName || 'Navigateur Web' }}</div>
                <div style="font-size: 0.78rem; color: #64748b;">{{ s.platform }}</div>
              </td>

              <td>
                <p-tag [value]="s.clientType" severity="info" />
              </td>

              <td style="font-family: monospace; font-size: 0.85rem;">
                {{ s.ipAddress || '—' }}
              </td>

              <td style="font-size: 0.85rem;">
                {{ s.lastUsedAt | date:'dd/MM/yyyy HH:mm' }}
              </td>

              <td style="text-align: right;">
                @if (s.current) {
                  <p-tag value="Session actuelle" severity="success" />
                } @else {
                  <p-button
                    label="Révoquer"
                    icon="pi pi-times"
                    size="small"
                    severity="danger"
                    [outlined]="true"
                    (onClick)="revokeSession(s.id)" />
                }
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>
  `
})
export class AdminProfileComponent implements OnInit {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);

  private readonly ACCOUNTS_ME_API = 'http://localhost:8082/api/v1/accounts/me';
  private readonly IDENTITY_API = 'http://localhost:8081/api/v1';

  account = signal<AdminAccount | null>(null);
  firstName = '';
  lastName = '';
  locale = 'fr';
  profileSaving = signal(false);
  photoLoading = signal(false);

  currentPassword = '';
  newPassword = '';
  passwordSaving = signal(false);

  sessions = signal<ActiveSessionItem[]>([]);
  sessionsLoading = signal(false);

  localeOptions = [
    { label: 'Français (fr)', value: 'fr' },
    { label: 'English (en)', value: 'en' }
  ];

  ngOnInit(): void {
    this.loadProfile();
    this.loadSessions();
  }

  loadProfile(): void {
    this.http.get<AdminAccount>(this.ACCOUNTS_ME_API).subscribe({
      next: (data) => {
        this.account.set(data);
        this.firstName = data.firstName ?? '';
        this.lastName = data.lastName ?? '';
        this.locale = data.locale || 'fr';
      }
    });
  }

  saveProfile(): void {
    this.profileSaving.set(true);
    this.http
      .patch<AdminAccount>(this.ACCOUNTS_ME_API, {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        locale: this.locale
      })
      .subscribe({
        next: (updated) => {
          this.account.set(updated);
          localStorage.setItem('lw_locale', updated.locale);
          this.profileSaving.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Profil mis à jour',
            detail: 'Vos informations personnelles ont été enregistrées.'
          });
        },
        error: (err) => {
          this.profileSaving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur de mise à jour',
            detail: mapApiErrorMessage(err)
          });
        }
      });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    this.photoLoading.set(true);
    this.http.put<AdminAccount>(`${this.ACCOUNTS_ME_API}/photo`, formData).subscribe({
      next: (updated) => {
        this.account.set(updated);
        this.photoLoading.set(false);
        input.value = '';
        this.messageService.add({
          severity: 'success',
          summary: 'Photo mise à jour',
          detail: 'Votre photo de profil a été enregistrée.'
        });
      },
      error: (err) => {
        this.photoLoading.set(false);
        input.value = '';
        this.messageService.add({
          severity: 'error',
          summary: 'Échec du téléversement',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  deletePhoto(): void {
    this.photoLoading.set(true);
    this.http.delete(`${this.ACCOUNTS_ME_API}/photo`).subscribe({
      next: () => {
        this.photoLoading.set(false);
        const current = this.account();
        if (current) {
          this.account.set({ ...current, photoUrl: null });
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Photo supprimée',
          detail: 'Votre avatar a été retiré.'
        });
      },
      error: (err) => {
        this.photoLoading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  changePassword(): void {
    this.passwordSaving.set(true);
    this.http
      .put(`${this.IDENTITY_API}/identities/me/password`, {
        currentPassword: this.currentPassword,
        newPassword: this.newPassword
      })
      .subscribe({
        next: () => {
          this.passwordSaving.set(false);
          this.currentPassword = '';
          this.newPassword = '';
          this.messageService.add({
            severity: 'success',
            summary: 'Mot de passe modifié',
            detail: 'Votre nouveau mot de passe est actif.'
          });
        },
        error: (err) => {
          this.passwordSaving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Échec du changement',
            detail: mapApiErrorMessage(err)
          });
        }
      });
  }

  loadSessions(): void {
    this.sessionsLoading.set(true);
    this.http.get<ActiveSessionItem[]>(`${this.IDENTITY_API}/sessions`).subscribe({
      next: (list) => {
        this.sessions.set(list);
        this.sessionsLoading.set(false);
      },
      error: () => {
        this.sessionsLoading.set(false);
      }
    });
  }

  revokeSession(sessionId: string): void {
    this.http.delete(`${this.IDENTITY_API}/sessions/${sessionId}`).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Session révoquée',
          detail: 'L\'appareil sélectionné a été déconnecté.'
        });
        this.loadSessions();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  revokeOtherSessions(): void {
    this.http.delete(`${this.IDENTITY_API}/sessions`, { params: { excludeCurrent: 'true' } }).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sessions révoquées',
          detail: 'Tous les autres appareils ont été déconnectés.'
        });
        this.loadSessions();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }
}