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
import { UsersViewModel } from '../../application/users.viewmodel';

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
  templateUrl: '../components/users-list.component.html'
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