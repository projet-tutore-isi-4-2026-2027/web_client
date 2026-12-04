import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { AccountListItem } from '../ports/account-list-item';
import { AccountsQuery } from '../ports/accounts-query';
import { ListAccountsUseCase } from '../use-cases/list-accounts.use-case';

/** State of the admin list of accounts (signals). Provided by the page. */
@Injectable()
export class AccountsListStore {
  private readonly listAccounts = inject(ListAccountsUseCase);

  readonly query = signal<AccountsQuery>({
    search: '',
    status: '',
    role: '',
    page: 1,
    size: 20,
    sort: 'createdAt,desc',
  });
  readonly items = signal<AccountListItem[]>([]);
  readonly totalItems = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async load(changes: Partial<AccountsQuery> = {}): Promise<void> {
    this.query.update((query) => ({ ...query, ...changes }));
    this.loading.set(true);
    this.error.set(null);
    try {
      const page = await this.listAccounts.execute(this.query());
      this.items.set(page.items);
      this.totalItems.set(page.totalItems);
    } catch (error) {
      this.error.set((error as ApiError).message);
    } finally {
      this.loading.set(false);
    }
  }
}
