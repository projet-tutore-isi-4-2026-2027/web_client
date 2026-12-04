import { AccountPage } from './account-page';
import { AccountProfile } from './account-profile';
import { AccountsQuery } from './accounts-query';
import { ProfileUpdate } from './profile-update';

/** Port: the accounts service. Bound to HttpAccountsApi in accounts.routes.ts. All methods throw ApiError. */
export abstract class AccountsApi {
  abstract getMyProfile(): Promise<AccountProfile>;
  abstract updateMyProfile(update: ProfileUpdate, version: number): Promise<AccountProfile>;
  abstract uploadMyPhoto(file: File): Promise<AccountProfile>;
  abstract deleteMyPhoto(): Promise<AccountProfile>;
  /** Downloads an authenticated photo. @returns an object URL to display (to revoke when no longer used). */
  abstract loadPhoto(photoPath: string): Promise<string>;
  abstract listAccounts(query: AccountsQuery): Promise<AccountPage>;
  /** GET /accounts/{id} (administrators). */
  abstract getAccount(id: string): Promise<AccountProfile>;
}
