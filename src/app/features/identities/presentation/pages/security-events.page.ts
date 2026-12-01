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
import { SecurityEventsViewModel } from '../../application/security-events.viewmodel';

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
  templateUrl: '../components/security-events.component.html'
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