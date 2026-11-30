import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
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
import { AuthService } from '../../core/auth/auth.service';
import { mapApiErrorMessage } from '../../core/auth/auth.models';

export interface AccountItem {
  id: string;
  firstName: string | null;
  lastName: string | null;
  locale: string;
  photoUrl: string | null;
  profileCompleted: boolean;
  role: 'ADMIN' | 'DRIVER';
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  updatedAt: string;
  version: number;
}

interface AccountsPageResponse {
  items: AccountItem[];
  page: {
    number: number;
    size: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface IdentityLookupResult {
  id: string;
  email: string | null;
  phoneNumber: string | null;
  role: 'ADMIN' | 'DRIVER';
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
}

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
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <!-- Barre d'outils & Recherche exacte Identity -->
      <p-card header="Comptes & Identités" subheader="Gestion des utilisateurs (service accounts :8082) et des accès (service identity :8081)">
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-end; justify-content: space-between; margin-bottom: 1.25rem;">
          <!-- Filtres liste paginée -->
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center;">
            <input
              pInputText
              type="text"
              [(ngModel)]="searchFilter"
              (keyup.enter)="reloadFirstPage()"
              placeholder="Rechercher par nom ou prénom..."
              style="width: 260px;" />

            <p-select
              [options]="statusOptions"
              [(ngModel)]="statusFilter"
              optionLabel="label"
              optionValue="value"
              placeholder="Tous les statuts"
              (onChange)="reloadFirstPage()"
              [style]="{ width: '180px' }" />

            <p-select
              [options]="sortOptions"
              [(ngModel)]="sortFilter"
              optionLabel="label"
              optionValue="value"
              (onChange)="reloadFirstPage()"
              [style]="{ width: '200px' }" />

            <p-button
              label="Filtrer"
              icon="pi pi-search"
              (onClick)="reloadFirstPage()" />
          </div>

          <!-- Bouton recherche exacte GET /api/v1/identities -->
          <p-button
            label="Recherche exacte (E-mail / Téléphone)"
            icon="pi pi-id-card"
            severity="secondary"
            [outlined]="true"
            (onClick)="openExactLookup()" />
        </div>

        <!-- Tableau paginé PrimeNG -->
        <p-table
          [value]="accounts()"
          [lazy]="true"
          (onLazyLoad)="loadAccounts($event)"
          [paginator]="true"
          [rows]="pageSize"
          [totalRecords]="totalRecords()"
          [loading]="loading()"
          [rowsPerPageOptions]="[10, 20, 50]"
          dataKey="id"
          styleClass="p-datatable-sm">

          <ng-template #header>
            <tr>
              <th>Utilisateur</th>
              <th>Identifiant (UUID)</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Profil</th>
              <th>Inscription</th>
              <th style="text-align: right;">Actions d'administration</th>
            </tr>
          </ng-template>

          <ng-template #body let-user>
            <tr>
              <td>
                <div style="display: flex; align-items: center; gap: 0.65rem;">
                  @if (user.photoUrl) {
                    <p-avatar [image]="user.photoUrl" shape="circle" />
                  } @else {
                    <p-avatar icon="pi pi-user" shape="circle" />
                  }
                  <div>
                    <div style="font-weight: 600;">
                      {{ (user.firstName || user.lastName) ? (user.firstName + ' ' + user.lastName) : 'Profil non renseigné' }}
                    </div>
                    <div style="font-size: 0.78rem; color: #64748b;">Langue : {{ user.locale }}</div>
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

              <td>
                <p-tag
                  [value]="user.profileCompleted ? 'Complet' : 'Incomplet'"
                  [severity]="user.profileCompleted ? 'success' : 'warn'" />
              </td>

              <td style="font-size: 0.85rem; color: #475569;">
                {{ user.createdAt | date:'dd/MM/yyyy HH:mm' }}
              </td>

              <td style="text-align: right;">
                <div style="display: inline-flex; gap: 0.4rem; justify-content: flex-end;">
                  @if (user.status !== 'DELETED') {
                    <!-- Changement de rôle (désactivé sur soi-même) -->
                    <p-button
                      [label]="user.role === 'ADMIN' ? 'Rétrograder DRIVER' : 'Promouvoir ADMIN'"
                      icon="pi pi-user-edit"
                      size="small"
                      severity="secondary"
                      [outlined]="true"
                      [disabled]="user.id === currentAdminId"
                      (onClick)="openRoleDialog(user)" />

                    <!-- Suspension ou Réactivation -->
                    @if (user.status === 'ACTIVE') {
                      <p-button
                        label="Suspendre"
                        icon="pi pi-ban"
                        size="small"
                        severity="danger"
                        [outlined]="true"
                        [disabled]="user.id === currentAdminId"
                        (onClick)="openSuspendDialog(user)" />
                    } @else if (user.status === 'SUSPENDED') {
                      <p-button
                        label="Réactiver"
                        icon="pi pi-check-circle"
                        size="small"
                        severity="success"
                        (onClick)="reactivateUser(user)" />
                    }
                  }
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template #emptymessage>
            <tr>
              <td colspan="7" style="text-align: center; padding: 2rem; color: #64748b;">
                Aucun compte trouvé pour ces critères.
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>

    <!-- Modale 1 : Suspension de compte (PUT /api/v1/identities/{id}/suspension) -->
    <p-dialog
      header="Suspendre le compte utilisateur"
      [(visible)]="suspendDialogVisible"
      [modal]="true"
      [style]="{ width: '450px' }">
      @if (selectedUser()) {
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <p-message
            severity="warn"
            text="La suspension révoque immédiatement toutes les sessions actives de l'utilisateur et bloque toute nouvelle connexion." />

          <div style="font-size: 0.9rem;">
            <strong>Compte ciblé :</strong>
            {{ selectedUser()!.firstName || '' }} {{ selectedUser()!.lastName || selectedUser()!.id }}
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label for="suspendReason" style="font-weight: 600; font-size: 0.9rem;">
              Motif de suspension (obligatoire, max 500 caractères)
            </label>
            <textarea
              pTextarea
              id="suspendReason"
              [(ngModel)]="suspendReason"
              rows="4"
              maxlength="500"
              placeholder="Ex. : Comportement frauduleux signalé ou non-respect des conditions d'utilisation..."
              fluid></textarea>
            <small style="text-align: right; color: #64748b;">{{ suspendReason.length }} / 500</small>
          </div>
        </div>
      }
      <ng-template #footer>
        <p-button label="Annuler" severity="secondary" (onClick)="suspendDialogVisible = false" />
        <p-button
          label="Confirmer la suspension"
          severity="danger"
          icon="pi pi-ban"
          [loading]="actionLoading()"
          [disabled]="!suspendReason.trim() || suspendReason.length > 500"
          (onClick)="confirmSuspend()" />
      </ng-template>
    </p-dialog>

    <!-- Modale 2 : Changement de rôle (PUT /api/v1/identities/{id}/role) -->
    <p-dialog
      header="Modifier le rôle de l'utilisateur"
      [(visible)]="roleDialogVisible"
      [modal]="true"
      [style]="{ width: '420px' }">
      @if (selectedUser()) {
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="font-size: 0.9rem;">
            <strong>Utilisateur :</strong>
            {{ selectedUser()!.firstName || '' }} {{ selectedUser()!.lastName || selectedUser()!.id }}
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <label style="font-weight: 600; font-size: 0.9rem;">Nouveau rôle</label>
            <p-select
              [options]="roleOptions"
              [(ngModel)]="targetRole"
              optionLabel="label"
              optionValue="value"
              fluid />
          </div>

          @if (targetRole === 'ADMIN') {
            <p-message
              severity="info"
              text="Le rôle ADMIN donne accès au portail d'administration (ADMIN_WEB) et à la gestion des comptes." />
          }
        </div>
      }
      <ng-template #footer>
        <p-button label="Annuler" severity="secondary" (onClick)="roleDialogVisible = false" />
        <p-button
          label="Enregistrer le rôle"
          icon="pi pi-check"
          [loading]="actionLoading()"
          [disabled]="!selectedUser() || targetRole === selectedUser()!.role"
          (onClick)="confirmRoleChange()" />
      </ng-template>
    </p-dialog>

    <!-- Modale 3 : Recherche exacte Identity (GET /api/v1/identities?email=...&phoneNumber=...) -->
    <p-dialog
      header="Recherche exacte dans le service Identity"
      [(visible)]="lookupDialogVisible"
      [modal]="true"
      [style]="{ width: '480px' }">
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <p style="margin: 0; font-size: 0.88rem; color: #475569;">
          Interroge directement <code>GET /api/v1/identities</code> par adresse e-mail ou numéro E.164 (ex. <code>+237690000000</code>).
        </p>

        <div style="display: flex; flex-direction: column; gap: 0.4rem;">
          <label style="font-weight: 600; font-size: 0.88rem;">Adresse e-mail</label>
          <input pInputText type="email" [(ngModel)]="lookupEmail" placeholder="utilisateur@exemple.cm" fluid />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.4rem;">
          <label style="font-weight: 600; font-size: 0.88rem;">Numéro de téléphone (E.164)</label>
          <input pInputText type="text" [(ngModel)]="lookupPhone" placeholder="+2376XXXXXXXX" fluid />
        </div>

        @if (lookupError()) {
          <p-message severity="error" [text]="lookupError()!" />
        }

        @if (lookupResult()) {
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 1rem; font-size: 0.88rem; display: flex; flex-direction: column; gap: 0.4rem;">
            <div><strong>UUID :</strong> <code>{{ lookupResult()!.id }}</code></div>
            <div><strong>E-mail :</strong> {{ lookupResult()!.email || '—' }} ({{ lookupResult()!.emailVerified ? 'vérifié' : 'non vérifié' }})</div>
            <div><strong>Téléphone :</strong> {{ lookupResult()!.phoneNumber || '—' }} ({{ lookupResult()!.phoneVerified ? 'vérifié' : 'non vérifié' }})</div>
            <div>
              <strong>Rôle / Statut :</strong>
              <p-tag [value]="lookupResult()!.role" severity="info" style="margin-right: 0.4rem;" />
              <p-tag [value]="lookupResult()!.status" [severity]="getStatusSeverity(lookupResult()!.status)" />
            </div>
          </div>
        }
      </div>
      <ng-template #footer>
        <p-button label="Fermer" severity="secondary" (onClick)="lookupDialogVisible = false" />
        <p-button
          label="Rechercher"
          icon="pi pi-search"
          [loading]="lookupLoading()"
          [disabled]="!lookupEmail.trim() && !lookupPhone.trim()"
          (onClick)="executeExactLookup()" />
      </ng-template>
    </p-dialog>
  `
})
export class UsersListComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  private readonly ACCOUNTS_API = 'http://localhost:8082/api/v1/accounts';
  private readonly IDENTITY_API = 'http://localhost:8081/api/v1/identities';

  currentAdminId = '';

  accounts = signal<AccountItem[]>([]);
  totalRecords = signal(0);
  loading = signal(false);

  pageNumber = 1;
  pageSize = 20;
  searchFilter = '';
  statusFilter = '';
  sortFilter = 'createdAt,desc';

  statusOptions = [
    { label: 'Tous les statuts', value: '' },
    { label: 'Actifs (ACTIVE)', value: 'ACTIVE' },
    { label: 'Suspendus (SUSPENDED)', value: 'SUSPENDED' },
    { label: 'Supprimés (DELETED)', value: 'DELETED' }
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

  // États des modales d'action
  selectedUser = signal<AccountItem | null>(null);
  actionLoading = signal(false);

  suspendDialogVisible = false;
  suspendReason = '';

  roleDialogVisible = false;
  targetRole: 'ADMIN' | 'DRIVER' = 'DRIVER';

  lookupDialogVisible = false;
  lookupEmail = '';
  lookupPhone = '';
  lookupLoading = signal(false);
  lookupError = signal<string | null>(null);
  lookupResult = signal<IdentityLookupResult | null>(null);

  ngOnInit(): void {
    const payload = this.authService.decodeAccessToken();
    this.currentAdminId = payload?.sub ?? '';
  }

  loadAccounts(event?: TableLazyLoadEvent): void {
    if (event) {
      const first = event.first ?? 0;
      const rows = event.rows ?? this.pageSize;
      this.pageSize = rows;
      this.pageNumber = Math.floor(first / rows) + 1; // Pagination base 1
    }

    this.loading.set(true);

    let params = new HttpParams()
      .set('page', this.pageNumber.toString())
      .set('size', this.pageSize.toString())
      .set('sort', this.sortFilter);

    if (this.searchFilter.trim()) {
      params = params.set('search', this.searchFilter.trim());
    }
    if (this.statusFilter) {
      params = params.set('status', this.statusFilter);
    }

    this.http.get<AccountsPageResponse>(this.ACCOUNTS_API, { params }).subscribe({
      next: (res) => {
        this.accounts.set(res.items);
        this.totalRecords.set(res.page.totalItems);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Chargement impossible',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  reloadFirstPage(): void {
    this.pageNumber = 1;
    this.loadAccounts();
  }

  getStatusSeverity(status: string): 'success' | 'danger' | 'secondary' {
    switch (status) {
      case 'ACTIVE':
        return 'success';
      case 'SUSPENDED':
        return 'danger';
      default:
        return 'secondary';
    }
  }

  
  openSuspendDialog(user: AccountItem): void {
    this.selectedUser.set(user);
    this.suspendReason = '';
    this.suspendDialogVisible = true;
  }

  confirmSuspend(): void {
    const user = this.selectedUser();
    if (!user) return;

    this.actionLoading.set(true);
    this.http
      .put(`${this.IDENTITY_API}/${user.id}/suspension`, { reason: this.suspendReason.trim() })
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.suspendDialogVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Compte suspendu',
            detail: 'Le compte est suspendu et ses sessions ont été révoquées.'
          });
          this.loadAccounts();
        },
        error: (err) => {
          this.actionLoading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Échec de la suspension',
            detail: mapApiErrorMessage(err)
          });
        }
      });
  }

  reactivateUser(user: AccountItem): void {
    this.http.delete(`${this.IDENTITY_API}/${user.id}/suspension`).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Compte réactivé',
          detail: 'Le statut du compte est repassé à ACTIVE.'
        });
        this.loadAccounts();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Échec de la réactivation',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  
  openRoleDialog(user: AccountItem): void {
    this.selectedUser.set(user);
    this.targetRole = user.role === 'ADMIN' ? 'DRIVER' : 'ADMIN';
    this.roleDialogVisible = true;
  }

  confirmRoleChange(): void {
    const user = this.selectedUser();
    if (!user) return;

    this.actionLoading.set(true);
    this.http
      .put(`${this.IDENTITY_API}/${user.id}/role`, { role: this.targetRole })
      .subscribe({
        next: () => {
          this.actionLoading.set(false);
          this.roleDialogVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Rôle mis à jour',
            detail: `Nouveau rôle attribué : ${this.targetRole}.`
          });
          this.loadAccounts();
        },
        error: (err) => {
          this.actionLoading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Échec du changement de rôle',
            detail: mapApiErrorMessage(err)
          });
        }
      });
  }

  // --- Recherche exacte Identity ---
  openExactLookup(): void {
    this.lookupEmail = '';
    this.lookupPhone = '';
    this.lookupError.set(null);
    this.lookupResult.set(null);
    this.lookupDialogVisible = true;
  }

  executeExactLookup(): void {
    this.lookupLoading.set(true);
    this.lookupError.set(null);
    this.lookupResult.set(null);

    let params = new HttpParams();
    if (this.lookupEmail.trim()) {
      params = params.set('email', this.lookupEmail.trim());
    }
    if (this.lookupPhone.trim()) {
      params = params.set('phoneNumber', this.lookupPhone.trim());
    }

    this.http.get<IdentityLookupResult>(this.IDENTITY_API, { params }).subscribe({
      next: (res) => {
        this.lookupLoading.set(false);
        this.lookupResult.set(res);
      },
      error: (err) => {
        this.lookupLoading.set(false);
        this.lookupError.set(mapApiErrorMessage(err));
      }
    });
  }
}