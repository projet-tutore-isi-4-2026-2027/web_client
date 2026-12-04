import { AccountRole } from './account-role';
import { AccountStatus } from './account-status';

export interface AccountListItem {
  id: string;
  firstName: string | null;
  lastName: string | null;
  role: AccountRole;
  status: AccountStatus;
  createdAt: Date;
}
