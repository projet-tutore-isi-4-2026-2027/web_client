import { Injectable, inject } from '@angular/core';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { IdentityApi } from '../ports/identity-api';

@Injectable()
export class RequestPasswordResetUseCase {
  private readonly identity = inject(IdentityApi);
  private readonly locale = inject(LocaleService);

  /** The e-mail is written in the displayed language. */
  execute(email: string): Promise<void> {
    return this.identity.requestPasswordReset(email.trim().toLowerCase(), this.locale.locale());
  }
}
