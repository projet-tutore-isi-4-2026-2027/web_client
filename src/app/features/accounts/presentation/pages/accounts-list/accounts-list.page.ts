import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { IllustrationComponent } from '../../../../../core/ui/illustration.component';
import { AccountsQuery } from '../../../application/ports/accounts-query';
import { AccountsListStore } from '../../../application/state/accounts-list.store';

@Component({
  selector: 'app-accounts-list-page',
  imports: [
    FormsModule,
    RouterLink,
    DatePipe,
    CardModule,
    TableModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    IllustrationComponent,
    SelectModule,
    ButtonModule,
    TagModule,
    MessageModule,
  ],
  providers: [AccountsListStore],
  templateUrl: './accounts-list.page.html',
})
export class AccountsListPage {
  readonly store = inject(AccountsListStore);
  search = '';

  readonly statusOptions = [
    { label: 'Tous les statuts', value: '' },
    { label: 'Actif', value: 'ACTIVE' },
    { label: 'Suspendu', value: 'SUSPENDED' },
    { label: 'En suppression', value: 'PENDING_DELETION' },
    { label: 'Supprimé', value: 'DELETED' },
  ];
  readonly roleOptions = [
    { label: 'Tous les rôles', value: '' },
    { label: 'Conducteur (DRIVER)', value: 'DRIVER' },
    { label: 'Administrateur (ADMIN)', value: 'ADMIN' },
  ];
  readonly sortOptions = [
    { label: 'Plus récents d’abord', value: 'createdAt,desc' },
    { label: 'Plus anciens d’abord', value: 'createdAt,asc' },
    { label: 'Nom (A → Z)', value: 'lastName,asc' },
    { label: 'Nom (Z → A)', value: 'lastName,desc' },
  ];

  onLazyLoad(event: TableLazyLoadEvent): void {
    const size = event.rows ?? this.store.query().size;
    void this.store.load({ page: Math.floor((event.first ?? 0) / size) + 1, size });
  }

  filter(changes: Partial<AccountsQuery> = {}): void {
    void this.store.load({ ...changes, search: this.search, page: 1 });
  }

  statusLabel(status: string): string {
    return this.statusOptions.find((option) => option.value === status)?.label ?? status;
  }

  /** Green = safe/active, red = blocked, orange = pending deletion, dashed grey = deleted. */
  statusSeverity(status: string): 'success' | 'danger' | 'warn' | 'secondary' {
    if (status === 'ACTIVE') return 'success';
    if (status === 'SUSPENDED') return 'danger';
    if (status === 'PENDING_DELETION') return 'warn';
    return 'secondary';
  }
}
