import { Injectable, inject } from '@angular/core';
import { AccountProfile } from '../ports/account-profile';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class UploadMyPhotoUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(file: File): Promise<AccountProfile> {
    return this.accounts.uploadMyPhoto(file);
  }
}
