import { Component, effect, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { AvatarModule } from 'primeng/avatar';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';
import { UsersViewModel } from './users.viewmodel';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    TableModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    TagModule,
    DialogModule,
    TextareaModule,
    AvatarModule,
    MessageModule
  ],
  providers: [UsersViewModel],
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <p-card header="Comptes & Identités" subheader="Gestion des utilisateurs (service accounts) et des accès (service identity)">
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end; justify-content: space-between; margin-bottom: 1.25rem;">
          <!-- Filtres liste paginée -->
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center;">
            <input
              pInputText
              type="text"
              [ngModel]="vm.searchQuery()"
              (ngModelChange)="vm.searchQuery.set($event)"
              (keyup.enter)="vm.reloadFirstPage()"
              placeholder="Rechercher par nom ou prénom..."
              style="width: 240px;" />

            <p-select
              [options]="statusOptions"
              [ngModel]="vm.statusFilter()"
              (ngModelChange)="vm.statusFilter.set($event); vm.reloadFirstPage()"
              optionLabel="label"
              optionValue="value"
              placeholder="Tous les statuts"
              [style]="{ width: '175px' }" />

            <p-select
              [options]="roleFilterOptions"
              [ngModel]="vm.roleFilter()"
              (ngModelChange)="vm.roleFilter.set($event); vm.reloadFirstPage()"
              optionLabel="label"
              optionValue="value"
              placeholder="Tous les rôles"
              [style]="{ width: '165px' }" />

            <p-select
              [options]="sortOptions"
              [ngModel]="vm.sort()"
              (ngModelChange)="vm.sort.set($event); vm.reloadFirstPage()"
              optionLabel="label"
              optionValue="value"
              [style]="{ width: '195px' }" />

            <p-button
              label="Filtrer"
              icon="pi pi-search"
              (onClick)="vm.reloadFirstPage()" />
          </div>

          <!-- Bouton recherche exacte GET /api/v1/identities -->
          <p-button
            label="Recherche exacte (E-mail / Téléphone)"
            icon="pi pi-id-card"
            severity="secondary"
            [outlined]="true"
            (onClick)="vm.openExactLookup()" />
        </div>

        <!-- Tableau paginé PrimeNG -->
        <p-table
          [value]="vm.accounts()"
          [lazy]="true"
          (onLazyLoad)="onLazyLoad($event)"
          [paginator]="true"
          [rows]="vm.size()"
          [totalRecords]="vm.totalItems()"
          [loading]="vm.isLoading()"
          [rowsPerPageOptions]="[10, 20, 50]"
          dataKey="id"
          styleClass="p-datatable-sm">

          <ng-template #header>
            <tr>
              <th>Utilisateur</th>
              <th>Identifiant (UUID)</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Inscription</th>
              <th style="text-align: right;">Actions d'administration</th>
            </tr>
          </ng-template>

          <ng-template #body let-user>
            <tr>
              <td>
                <div style="display: flex; align-items: center; gap: 0.65rem;">
                  @if (vm.resolvePhoto(user.photoUrl)) {
                    <p-avatar [image]="vm.resolvePhoto(user.photoUrl)!" shape="circle" />
                  } @else {
                    <p-avatar icon="pi pi-user" shape="circle" />
                  }
                  <div>
                    <div style="font-weight: 600;">
                      {{ (user.firstName || user.lastName) ? ((user.firstName || '') + ' ' + (user.lastName || '')).trim() : 'Profil non renseigné' }}
                    </div>
                  </div>
                </div>
              </td>

              <td>
                <code style="font-size: 0.78rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px;">
                  {{ user.id }}
                </code>
              </td>

              <td>
                <p-tag
                  [value]="user.role"
                  [severity]="user.role === 'ADMIN' ? 'info' : 'secondary'" />
              </td>

              <td>
                <p-tag
                  [value]="user.status"
                  [severity]="getStatusSeverity(user.status)" />
              </td>

              <td style="font-size: 0.85rem; color: #475569;">
                {{ user.createdAt | date:'dd/MM/yyyy HH:mm' }}
              </td>

              <td style="text-align: right;">
                <div style="display: inline-flex; gap: 0.4rem; justify-content: flex-end;">
                  @if (user.status !== 'DELETED') {
                    <p-button
                      [label]="user.role === 'ADMIN' ? 'Rétrograder DRIVER' : 'Promouvoir ADMIN'"
                      icon="pi pi-user-edit"
                      size="small"
                      severity="secondary"
                      [outlined]="true"
                      [disabled]="user.id === vm.currentAdminId"
                      (onClick)="vm.openRoleDialog(user)" />

                    @if (user.status === 'ACTIVE') {
                      <p-button
                        label="Suspendre"
                        icon="pi pi-ban"
                        size="small"
                        severity="danger"
                        [outlined]="true"
                        [disabled]="user.id === vm.currentAdminId"
                        (onClick)="vm.openSuspendDialog(user)" />
                    } @else if (user.status === 'SUSPENDED') {
                      <p-button
                        label="Réactiver"
                        icon="pi pi-check-circle"
                        size="small"
                        severity="success"
                        (onClick)="vm.reactivateUser(user)" />
                    }
                  }
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template #emptymessage>
            <tr>
              <td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">
                Aucun compte trouvé pour ces critères.
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>

    <!-- Modale 1 : Suspension de compte -->
    <p-dialog
      header="Suspendre le compte utilisateur"
      [visible]="vm.suspendDialogVisible()"
      (visibleChange)="vm.suspendDialogVisible.set($event)"
      [modal]="true"
      [style]="{ width: '450px' }">
      @if (vm.selectedUser()) {
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <p-message
            severity="warn"
            text="La suspension révoque immédiatement toutes les sessions actives de l'utilisateur et bloque toute nouvelle connexion." />

          <div style="font-size: 0.9rem;">
            <strong>Compte ciblé :</strong>
            {{ vm.selectedUser()!.firstName || '' }} {{ vm.selectedUser()!.lastName || vm.selectedUser()!.id }}
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label for="suspendReason" style="font-weight: 600; font-size: 0.9rem;">
              Motif de suspension (obligatoire, max 500 caractères)
            </label>
            <textarea
              pTextarea
              id="suspendReason"
              [ngModel]="vm.suspendReason()"
              (ngModelChange)="vm.suspendReason.set($event)"
              rows="4"
              maxlength="500"
              placeholder="Ex. : Comportement frauduleux signalé ou non-respect des conditions d'utilisation..."
              fluid></textarea>
            <small style="text-align: right; color: #64748b;">{{ vm.suspendReason().length }} / 500</small>
          </div>
        </div>
      }
      <ng-template #footer>
        <p-button label="Annuler" severity="secondary" (onClick)="vm.suspendDialogVisible.set(false)" />
        <p-button
          label="Confirmer la suspension"
          severity="danger"
          icon="pi pi-ban"
          [loading]="vm.isActionSubmitting()"
          [disabled]="!vm.suspendReason().trim() || vm.suspendReason().length > 500"
          (onClick)="vm.confirmSuspend()" />
      </ng-template>
    </p-dialog>

    <!-- Modale 2 : Changement de rôle -->
    <p-dialog
      header="Modifier le rôle de l'utilisateur"
      [visible]="vm.roleDialogVisible()"
      (visibleChange)="vm.roleDialogVisible.set($event)"
      [modal]="true"
      [style]="{ width: '420px' }">
      @if (vm.selectedUser()) {
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="font-size: 0.9rem;">
            <strong>Utilisateur :</strong>
            {{ vm.selectedUser()!.firstName || '' }} {{ vm.selectedUser()!.lastName || vm.selectedUser()!.id }}
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label style="font-weight: 600; font-size: 0.9rem;">Nouveau rôle</label>
            <p-select
              [options]="roleOptions"
              [ngModel]="vm.targetRole()"
              (ngModelChange)="vm.targetRole.set($event)"
              optionLabel="label"
              optionValue="value"
              fluid />
          </div>

          @if (vm.targetRole() === 'ADMIN') {
            <p-message
              severity="info"
              text="Le rôle ADMIN donne accès au portail d'administration (ADMIN_WEB) et à la gestion des comptes." />
          }
        </div>
      }
      <ng-template #footer>
        <p-button label="Annuler" severity="secondary" (onClick)="vm.roleDialogVisible.set(false)" />
        <p-button
          label="Enregistrer le rôle"
          icon="pi pi-check"
          [loading]="vm.isActionSubmitting()"
          [disabled]="!vm.selectedUser() || vm.targetRole() === vm.selectedUser()!.role"
          (onClick)="vm.confirmRoleChange()" />
      </ng-template>
    </p-dialog>

    <!-- Modale 3 : Recherche exacte Identity -->
    <p-dialog
      header="Recherche exacte dans le service Identity"
      [visible]="vm.lookupDialogVisible()"
      (visibleChange)="vm.lookupDialogVisible.set($event)"
      [modal]="true"
      [style]="{ width: '480px' }">
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <p style="margin: 0; font-size: 0.88rem; color: #475569;">
          Interroge directement <code>GET /api/v1/identities</code> par adresse e-mail ou numéro E.164 (ex. <code>+237690000000</code>).
        </p>

        <div style="display: flex; flex-direction: column; gap: 0.4rem;">
          <label style="font-weight: 600; font-size: 0.88rem;">Adresse e-mail</label>
          <input
            pInputText
            type="email"
            [ngModel]="vm.lookupEmail()"
            (ngModelChange)="vm.lookupEmail.set($event)"
            placeholder="utilisateur@exemple.cm"
            fluid />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.4rem;">
          <label style="font-weight: 600; font-size: 0.88rem;">Numéro de téléphone (E.164)</label>
          <input
            pInputText
            type="text"
            [ngModel]="vm.lookupPhone()"
            (ngModelChange)="vm.lookupPhone.set($event)"
            placeholder="+2376XXXXXXXX"
            fluid />
        </div>

        @if (vm.lookupError()) {
          <p-message severity="error" [text]="vm.lookupError()!" />
        }

        @if (vm.lookupResult()) {
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; font-size: 0.88rem; display: flex; flex-direction: column; gap: 0.4rem;">
            <div><strong>UUID :</strong> <code>{{ vm.lookupResult()!.id }}</code></div>
            <div><strong>E-mail :</strong> {{ vm.lookupResult()!.email || '—' }} ({{ vm.lookupResult()!.emailVerified ? 'vérifié' : 'non vérifié' }})</div>
            <div><strong>Téléphone :</strong> {{ vm.lookupResult()!.phoneNumber || '—' }}</div>
            <div>
              <strong>Rôle / Statut :</strong>
              <p-tag [value]="vm.lookupResult()!.role" severity="info" style="margin-right: 0.4rem;" />
              <p-tag [value]="vm.lookupResult()!.status" [severity]="getStatusSeverity(vm.lookupResult()!.status)" />
            </div>
          </div>
        }
      </div>
      <ng-template #footer>
        <p-button label="Fermer" severity="secondary" (onClick)="vm.lookupDialogVisible.set(false)" />
        <p-button
          label="Rechercher"
          icon="pi pi-search"
          [loading]="vm.lookupLoading()"
          [disabled]="!vm.lookupEmail().trim() && !vm.lookupPhone().trim()"
          (onClick)="vm.executeExactLookup()" />
      </ng-template>
    </p-dialog>
  `
})
export class UsersListComponent {
  readonly vm = inject(UsersViewModel);
  private readonly messageService = inject(MessageService);

  statusOptions = [
    { label: 'Tous les statuts', value: '' },
    { label: 'Actifs (ACTIVE)', value: 'ACTIVE' },
    { label: 'Suspendus (SUSPENDED)', value: 'SUSPENDED' },
    { label: 'En suppression (PENDING_DELETION)', value: 'PENDING_DELETION' },
    { label: 'Supprimés (DELETED)', value: 'DELETED' }
  ];

  roleFilterOptions = [
    { label: 'Tous les rôles', value: '' },
    { label: 'Conducteur (DRIVER)', value: 'DRIVER' },
    { label: 'Administrateur (ADMIN)', value: 'ADMIN' }
  ];

  sortOptions = [
    { label: 'Plus récents d\'abord', value: 'createdAt,desc' },
    { label: 'Plus anciens d\'abord', value: 'createdAt,asc' },
    { label: 'Nom (A → Z)', value: 'lastName,asc' },
    { label: 'Nom (Z → A)', value: 'lastName,desc' }
  ];

  roleOptions = [
    { label: 'Conducteur / Utilisateur (DRIVER)', value: 'DRIVER' },
    { label: 'Administrateur (ADMIN)', value: 'ADMIN' }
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

  onLazyLoad(event: TableLazyLoadEvent): void {
    const first = event.first ?? 0;
    const rows = event.rows ?? this.vm.size();
    const page = Math.floor(first / rows) + 1;
    void this.vm.changePage(page, rows);
  }

  getStatusSeverity(status: string): 'success' | 'danger' | 'warn' | 'secondary' {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'SUSPENDED':
        return 'danger';
      case 'PENDING_DELETION':
        return 'warn';
      default:
        return 'secondary';
    }
  }
}