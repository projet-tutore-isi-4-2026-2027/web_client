import { Injectable, inject } from '@angular/core';
import { AccountProfile } from '../ports/account-profile';
import { ProfileUpdate } from '../ports/profile-update';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class UpdateMyProfileUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(update: ProfileUpdate, version: number): Promise<AccountProfile> {
    return this.accounts.updateMyProfile(
      { ...update, firstName: update.firstName.trim(), lastName: update.lastName.trim() },
      version,
    );
  }
}
