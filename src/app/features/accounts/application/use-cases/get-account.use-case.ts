import { Injectable, inject } from '@angular/core';
import { AccountProfile } from '../ports/account-profile';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class GetAccountUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(id: string): Promise<AccountProfile> {
    return this.accounts.getAccount(id);
  }
}
