import { Component, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { mapApiErrorMessage } from '../../core/auth/auth.models';

export interface SecurityEventItem {
  id: string;
  userId: string;
  actorId: string | null;
  type: string;
  occurredAt: string;
  loginMethod: string | null;
  deviceName: string | null;
  platform: string | null;
  ipAddress: string | null;
}

interface SecurityEventsPageResponse {
  items: SecurityEventItem[];
  page: {
    number: number;
    size: number;
    totalItems: number;
    totalPages: number;
  };
}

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
  template: `
    <p-card
      header="Journal de sécurité global"
      subheader="Traçabilité des connexions, révocations, changements de rôle et suspensions (service identity :8081)">

      <!-- Barre de filtres -->
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: flex-end; margin-bottom: 1.25rem;">
        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Utilisateur ciblé (UUID)</label>
          <input
            pInputText
            type="text"
            [(ngModel)]="userIdFilter"
            placeholder="0193a7a0-0000-7000..."
            style="width: 240px;" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Type d'événement</label>
          <p-select
            [options]="eventTypeOptions"
            [(ngModel)]="typeFilter"
            optionLabel="label"
            optionValue="value"
            [style]="{ width: '230px' }" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Du (Date / Heure)</label>
          <p-datepicker
            [(ngModel)]="fromDate"
            [showTime]="true"
            hourFormat="24"
            dateFormat="dd/mm/yy"
            placeholder="Début"
            [style]="{ width: '180px' }" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.35rem;">
          <label style="font-size: 0.82rem; font-weight: 600;">Au (Date / Heure)</label>
          <p-datepicker
            [(ngModel)]="toDate"
            [showTime]="true"
            hourFormat="24"
            dateFormat="dd/mm/yy"
            placeholder="Fin"
            [style]="{ width: '180px' }" />
        </div>

        <div style="display: flex; gap: 0.5rem;">
          <p-button label="Filtrer" icon="pi pi-filter" (onClick)="reloadFirstPage()" />
          <p-button label="Réinitialiser" icon="pi pi-times" severity="secondary" [outlined]="true" (onClick)="resetFilters()" />
        </div>
      </div>

      <!-- Tableau d'audit -->
      <p-table
        [value]="events()"
        [lazy]="true"
        (onLazyLoad)="loadEvents($event)"
        [paginator]="true"
        [rows]="pageSize"
        [totalRecords]="totalRecords()"
        [loading]="loading()"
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
              <code style="font-size: 0.78rem; background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px;">
                {{ ev.userId }}
              </code>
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
  private http = inject(HttpClient);
  private messageService = inject(MessageService);

  private readonly EVENTS_API = 'http://localhost:8081/api/v1/security-events';

  events = signal<SecurityEventItem[]>([]);
  totalRecords = signal(0);
  loading = signal(false);

  pageNumber = 1;
  pageSize = 20;

  userIdFilter = '';
  typeFilter = '';
  fromDate: Date | null = null;
  toDate: Date | null = null;

  eventTypeOptions = [
    { label: 'Tous les événements', value: '' },
    { label: 'Connexion réussie (LOGIN_SUCCEEDED)', value: 'LOGIN_SUCCEEDED' },
    { label: 'Échec connexion (LOGIN_FAILED)', value: 'LOGIN_FAILED' },
    { label: 'Déconnexion (LOGOUT)', value: 'LOGOUT' },
    { label: 'Mot de passe modifié (PASSWORD_CHANGED)', value: 'PASSWORD_CHANGED' },
    { label: 'Mot de passe réinitialisé (PASSWORD_RESET)', value: 'PASSWORD_RESET' },
    { label: 'Compte suspendu (SUSPENDED)', value: 'SUSPENDED' },
    { label: 'Compte réactivé (REACTIVATED)', value: 'REACTIVATED' },
    { label: 'Rôle modifié (ROLE_CHANGED)', value: 'ROLE_CHANGED' },
    { label: 'Jeton réutilisé (REFRESH_TOKEN_REUSED)', value: 'REFRESH_TOKEN_REUSED' },
    { label: 'Session révoquée (SESSION_REVOKED)', value: 'SESSION_REVOKED' }
  ];

  loadEvents(event?: TableLazyLoadEvent): void {
    if (event) {
      const first = event.first ?? 0;
      const rows = event.rows ?? this.pageSize;
      this.pageSize = rows;
      this.pageNumber = Math.floor(first / rows) + 1;
    }

    this.loading.set(true);

    let params = new HttpParams()
      .set('page', this.pageNumber.toString())
      .set('size', this.pageSize.toString());

    if (this.userIdFilter.trim()) {
      params = params.set('userId', this.userIdFilter.trim());
    }
    if (this.typeFilter) {
      params = params.set('type', this.typeFilter);
    }
    if (this.fromDate) {
      params = params.set('from', this.fromDate.toISOString());
    }
    if (this.toDate) {
      params = params.set('to', this.toDate.toISOString());
    }

    this.http.get<SecurityEventsPageResponse>(this.EVENTS_API, { params }).subscribe({
      next: (res) => {
        this.events.set(res.items);
        this.totalRecords.set(res.page.totalItems);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur de chargement',
          detail: mapApiErrorMessage(err)
        });
      }
    });
  }

  reloadFirstPage(): void {
    this.pageNumber = 1;
    this.loadEvents();
  }

  resetFilters(): void {
    this.userIdFilter = '';
    this.typeFilter = '';
    this.fromDate = null;
    this.toDate = null;
    this.reloadFirstPage();
  }

  getEventSeverity(type: string): 'success' | 'danger' | 'warn' | 'info' | 'secondary' {
    if (type.includes('SUCCEEDED') || type === 'REACTIVATED') return 'success';
    if (type.includes('FAILED') || type === 'SUSPENDED' || type.includes('REUSED')) return 'danger';
    if (type.includes('REVOKED') || type.includes('RESET')) return 'warn';
    if (type === 'ROLE_CHANGED' || type === 'PASSWORD_CHANGED') return 'info';
    return 'secondary';
  }
}