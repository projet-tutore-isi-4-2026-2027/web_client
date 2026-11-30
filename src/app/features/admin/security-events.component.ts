import { Component, effect, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { SecurityEventsViewModel } from './security-events.viewmodel';

@Component({
  selector: 'app-security-events',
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
    DatePickerModule
  ],
  providers: [SecurityEventsViewModel],
  template: `
    <p-card
      header="Journal de sécurité global"
      subheader="Traçabilité des connexions, révocations, changements de rôle et suspensions (service identity)">

      <!-- Barre de filtres -->
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; margin-bottom: 1.25rem;">
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Utilisateur ciblé (UUID)</label>
          <input
            pInputText
            type="text"
            [ngModel]="vm.userIdFilter()"
            (ngModelChange)="vm.userIdFilter.set($event)"
            (keyup.enter)="vm.reloadFirstPage()"
            placeholder="0193a7a0-0000-7000..."
            style="width: 240px;" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Type d'événement</label>
          <p-select
            [options]="eventTypeOptions"
            [ngModel]="vm.typeFilter()"
            (ngModelChange)="vm.typeFilter.set($event)"
            optionLabel="label"
            optionValue="value"
            [style]="{ width: '250px' }" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Du (Date / Heure)</label>
          <p-datepicker
            [ngModel]="vm.fromDate()"
            (ngModelChange)="vm.fromDate.set($event)"
            [showTime]="true"
            hourFormat="24"
            dateFormat="dd/mm/yy"
            placeholder="Début"
            [style]="{ width: '180px' }" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Au (Date / Heure)</label>
          <p-datepicker
            [ngModel]="vm.toDate()"
            (ngModelChange)="vm.toDate.set($event)"
            [showTime]="true"
            hourFormat="24"
            dateFormat="dd/mm/yy"
            placeholder="Fin"
            [style]="{ width: '180px' }" />
        </div>

        <div style="display: flex; gap: 0.5rem;">
          <p-button label="Filtrer" icon="pi pi-filter" (onClick)="vm.reloadFirstPage()" />
          <p-button label="Réinitialiser" icon="pi pi-times" severity="secondary" [outlined]="true" (onClick)="vm.resetFilters()" />
        </div>
      </div>

      <!-- Tableau d'audit -->
      <p-table
        [value]="vm.events()"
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
            <th>Horodatage</th>
            <th>Événement</th>
            <th>Utilisateur ciblé (userId)</th>
            <th>Acteur (actorId)</th>
            <th>Méthode / Appareil</th>
            <th>Adresse IP</th>
          </tr>
        </ng-template>

        <ng-template #body let-ev>
          <tr>
            <td style="font-size: 0.85rem; white-space: nowrap;">
              {{ ev.occurredAt | date:'dd/MM/yyyy HH:mm:ss' }}
            </td>

            <td>
              <p-tag [value]="ev.type" [severity]="getEventSeverity(ev.type)" />
            </td>

            <td>
              @if (ev.userId) {
                <code style="font-size: 0.78rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px;">
                  {{ ev.userId }}
                </code>
              } @else {
                <span style="color: #94a3b8; font-size: 0.85rem;">Compte inconnu</span>
              }
            </td>

            <td>
              @if (ev.actorId) {
                <code style="font-size: 0.78rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px;">
                  {{ ev.actorId }}
                </code>
              } @else {
                <span style="color: #94a3b8; font-size: 0.85rem;">Système / Soi-même</span>
              }
            </td>

            <td style="font-size: 0.85rem;">
              <div>{{ ev.loginMethod || '—' }}</div>
              <div style="font-size: 0.78rem; color: #64748b;">
                {{ ev.deviceName || 'Appareil inconnu' }} ({{ ev.platform || '—' }})
              </div>
            </td>

            <td style="font-size: 0.85rem; font-family: monospace;">
              {{ ev.ipAddress || '—' }}
            </td>
          </tr>
        </ng-template>

        <ng-template #emptymessage>
          <tr>
            <td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">
              Aucun événement de sécurité enregistré pour ces critères.
            </td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `
})
export class SecurityEventsComponent {
  readonly vm = inject(SecurityEventsViewModel);
  private readonly messageService = inject(MessageService);

  eventTypeOptions = [
    { label: 'Tous les événements', value: '' },
    { label: 'Inscription (SIGN_UP)', value: 'SIGN_UP' },
    { label: 'Connexion réussie (LOGIN_SUCCEEDED)', value: 'LOGIN_SUCCEEDED' },
    { label: 'Échec connexion (LOGIN_FAILED)', value: 'LOGIN_FAILED' },
    { label: 'Compte verrouillé (LOGIN_LOCKED)', value: 'LOGIN_LOCKED' },
    { label: 'Déconnexion (LOGOUT)', value: 'LOGOUT' },
    { label: 'Déconnexion globale (LOGOUT_ALL)', value: 'LOGOUT_ALL' },
    { label: 'Session révoquée (SESSION_REVOKED)', value: 'SESSION_REVOKED' },
    { label: 'Réutilisation jeton (TOKEN_REUSE_DETECTED)', value: 'TOKEN_REUSE_DETECTED' },
    { label: 'Mot de passe modifié (PASSWORD_CHANGED)', value: 'PASSWORD_CHANGED' },
    { label: 'Mot de passe réinitialisé (PASSWORD_RESET)', value: 'PASSWORD_RESET' },
    { label: 'Compte suspendu (SUSPENDED)', value: 'SUSPENDED' },
    { label: 'Compte réactivé (REACTIVATED)', value: 'REACTIVATED' },
    { label: 'Rôle modifié (ROLE_CHANGED)', value: 'ROLE_CHANGED' },
    { label: 'Suppression demandée (DELETION_REQUESTED)', value: 'DELETION_REQUESTED' },
    { label: 'Suppression annulée (DELETION_CANCELLED)', value: 'DELETION_CANCELLED' },
    { label: 'Compte anonymisé (DELETED)', value: 'DELETED' }
  ];

  constructor() {
    effect(() => {
      const err = this.vm.errorMessage();
      if (err) {
        this.messageService.add({ severity: 'error', summary: 'Erreur de chargement', detail: err });
      }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    const first = event.first ?? 0;
    const rows = event.rows ?? this.vm.size();
    const page = Math.floor(first / rows) + 1;
    void this.vm.changePage(page, rows);
  }

  getEventSeverity(type: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' {
    if (type.includes('SUCCEEDED') || type === 'REACTIVATED' || type === 'SIGN_UP') return 'success';
    if (type.includes('FAILED') || type === 'SUSPENDED' || type === 'TOKEN_REUSE_DETECTED' || type === 'LOGIN_LOCKED') return 'danger';
    if (type.includes('REVOKED') || type.includes('RESET') || type === 'LOGOUT_ALL') return 'warn';
    if (type === 'ROLE_CHANGED' || type === 'PASSWORD_CHANGED') return 'info';
    return 'secondary';
  }
}