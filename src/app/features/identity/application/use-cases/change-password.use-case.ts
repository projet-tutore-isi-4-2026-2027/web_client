import { Injectable, inject } from '@angular/core';
import { IdentityApi } from '../ports/identity-api';
import { PasswordChange } from '../ports/password-change';

@Injectable()
export class ChangePasswordUseCase {
  private readonly identity = inject(IdentityApi);

  /** The current session is kept; every other session of the administrator is revoked by the server. */
  execute(change: PasswordChange): Promise<void> {
    return this.identity.changePassword(change);
  }
}
