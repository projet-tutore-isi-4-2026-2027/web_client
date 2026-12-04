import { Injectable, inject } from '@angular/core';
import { AccountPage } from '../ports/account-page';
import { AccountsQuery } from '../ports/accounts-query';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class ListAccountsUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(query: AccountsQuery): Promise<AccountPage> {
    return this.accounts.listAccounts(query);
  }
}
