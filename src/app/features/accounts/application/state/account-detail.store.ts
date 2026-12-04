import { Injectable, inject, signal } from '@angular/core';
import { ApiError } from '../../../../core/errors/api-error';
import { AccountProfile } from '../ports/account-profile';
import { GetAccountUseCase } from '../use-cases/get-account.use-case';
import { LoadPhotoUseCase } from '../use-cases/load-photo.use-case';

/** State of the detail of one account (administrators). Provided by the page. */
@Injectable()
export class AccountDetailStore {
  private readonly getAccount = inject(GetAccountUseCase);
  private readonly loadPhoto = inject(LoadPhotoUseCase);

  readonly account = signal<AccountProfile | null>(null);
  readonly photoUrl = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async load(id: string): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const account = await this.getAccount.execute(id);
      this.account.set(account);
      this.replacePhotoUrl(
        account.photoPath
          ? await this.loadPhoto.execute(account.photoPath).catch(() => null)
          : null,
      );
    } catch (error) {
      this.error.set((error as ApiError).message);
    } finally {
      this.loading.set(false);
    }
  }

  dispose(): void {
    this.replacePhotoUrl(null);
  }

  private replacePhotoUrl(url: string | null): void {
    const previous = this.photoUrl();
    if (previous) URL.revokeObjectURL(previous);
    this.photoUrl.set(url);
  }
}
