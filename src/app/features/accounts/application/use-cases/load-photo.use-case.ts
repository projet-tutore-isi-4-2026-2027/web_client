import { Injectable, inject } from '@angular/core';
import { AccountsApi } from '../ports/accounts-api';

@Injectable()
export class LoadPhotoUseCase {
  private readonly accounts = inject(AccountsApi);

  execute(photoPath: string): Promise<string> {
    return this.accounts.loadPhoto(photoPath);
  }
}
