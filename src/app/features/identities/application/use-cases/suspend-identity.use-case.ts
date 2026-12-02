import { Injectable, inject } from '@angular/core';
import { SuspendIdentityResponse } from '../../models/identity.model';
import { IdentityService } from '../../infrastructure/api/identity.service';

@Injectable({ providedIn: 'root' })
export class SuspendIdentityUseCase {
  private readonly identityService = inject(IdentityService);

  execute(identityId: string, reason: string): Promise<SuspendIdentityResponse> {
    return this.identityService.suspendIdentity(identityId, reason);
  }
}
