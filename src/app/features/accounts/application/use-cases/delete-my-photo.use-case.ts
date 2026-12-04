import { Injectable, inject } from '@angular/core';
import { AccountProfile } from '../ports/account-profile';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class DeleteMyPhotoUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(): Promise<AccountProfile> {
    return this.accounts.deleteMyPhoto();
  }
}
