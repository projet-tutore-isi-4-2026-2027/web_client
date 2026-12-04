import { Locale } from '../../../../core/i18n/locale';
import { AccountRole } from './account-role';
import { AccountStatus } from './account-status';

/** Profile of an account (GET /accounts/me, GET /accounts/{id}). */
export interface AccountProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  locale: Locale;
  /** Path of the photo on the API (authenticated), null without photo. */
  photoPath: string | null;
  profileCompleted: boolean;
  role: AccountRole;
  status: AccountStatus;
  createdAt: Date;
  updatedAt: Date;
  /** Sent back in If-Match to detect concurrent changes. */
  version: number;
}
