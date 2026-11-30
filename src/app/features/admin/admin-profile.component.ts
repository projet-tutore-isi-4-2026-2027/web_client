import { Component, effect, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ProfileViewModel } from './profile.viewmodel';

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
  providers: [ProfileViewModel],
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); gap: 1.5rem;">
        <!-- Carte 1 : Informations personnelles & Photo (service accounts) -->
        <p-card header="Informations du profil" subheader="Service accounts & stockage photo MinIO">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
            @if (vm.resolvePhoto(vm.profile()?.photoUrl)) {
              <p-avatar [image]="vm.resolvePhoto(vm.profile()?.photoUrl)!" shape="circle" size="xlarge" />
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
                [loading]="vm.isUploadingPhoto()"
                (onClick)="fileInput.click()" />
              @if (vm.profile()?.photoUrl) {
                <p-button
                  label="Supprimer"
                  icon="pi pi-trash"
                  size="small"
                  severity="danger"
                  [outlined]="true"
                  [loading]="vm.isUploadingPhoto()"
                  (onClick)="vm.deletePhoto()" />
              }
            </div>
          </div>

          <form (ngSubmit)="vm.saveProfile()" style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Prénom</label>
              <input
                pInputText
                type="text"
                [ngModel]="vm.firstName()"
                (ngModelChange)="vm.firstName.set($event)"
                name="firstName"
                fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Nom</label>
              <input
                pInputText
                type="text"
                [ngModel]="vm.lastName()"
                (ngModelChange)="vm.lastName.set($event)"
                name="lastName"
                fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Langue préférée (Accept-Language)</label>
              <p-select
                [options]="localeOptions"
                [ngModel]="vm.locale()"
                (ngModelChange)="vm.locale.set($event)"
                name="locale"
                optionLabel="label"
                optionValue="value"
                fluid />
            </div>

            <p-button
              type="submit"
              label="Enregistrer le profil"
              icon="pi pi-check"
              [loading]="vm.isSavingProfile()" />
          </form>
        </p-card>

        <!-- Carte 2 : Changement de mot de passe (service identity) -->
        <p-card header="Sécurité du mot de passe" subheader="PUT /api/v1/identities/me/password (conserve la session courante)">
          <form (ngSubmit)="vm.changePassword()" style="display: flex; flex-direction: column; gap: 1rem;">
            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Mot de passe actuel</label>
              <p-password
                [ngModel]="vm.currentPassword()"
                (ngModelChange)="vm.currentPassword.set($event)"
                name="currentPassword"
                [feedback]="false"
                [toggleMask]="true"
                fluid />
            </div>

            <div style="display: flex; flex-direction: column; gap: 0.35rem;">
              <label style="font-weight: 600; font-size: 0.88rem;">Nouveau mot de passe (8 à 128 caractères)</label>
              <p-password
                [ngModel]="vm.newPassword()"
                (ngModelChange)="vm.newPassword.set($event)"
                name="newPassword"
                [toggleMask]="true"
                fluid />
            </div>

            <p-button
              type="submit"
              label="Mettre à jour le mot de passe"
              icon="pi pi-lock"
              [loading]="vm.isChangingPassword()"
              [disabled]="!vm.currentPassword() || vm.newPassword().length < 8 || vm.newPassword().length > 128" />
          </form>
        </p-card>
      </div>

      <!-- Carte 3 : Appareils et sessions actives (service identity) -->
      <p-card header="Mes sessions actives" subheader="Liste des appareils connectés à ce compte administrateur">
        <div style="display: flex; justify-content: flex-end; margin-bottom: 1rem;">
          <p-button
            label="Déconnecter tous les appareils (y compris celui-ci)"
            icon="pi pi-shield"
            severity="danger"
            [outlined]="true"
            size="small"
            [disabled]="vm.sessions().length === 0"
            (onClick)="vm.revokeAllSessions()" />
        </div>

        <p-table [value]="vm.sessions()" [loading]="vm.isLoadingSessions()" styleClass="p-datatable-sm">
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
                    (onClick)="vm.revokeSession(s.id)" />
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
  readonly vm = inject(ProfileViewModel);
  private readonly messageService = inject(MessageService);

  localeOptions = [
    { label: 'Français (fr)', value: 'fr' },
    { label: 'English (en)', value: 'en' }
  ];

  constructor() {
    effect(() => {
      const err = this.vm.errorMessage();
      if (err) {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err });
      }
    });

    effect(() => {
      const ok = this.vm.successMessage();
      if (ok) {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: ok });
      }
    });
  }

  ngOnInit(): void {
    void this.vm.loadAll();
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    void this.vm.uploadPhoto(file).finally(() => {
      input.value = '';
    });
  }
}