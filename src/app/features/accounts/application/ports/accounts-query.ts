import { AccountRole } from './account-role';
import { AccountStatus } from './account-status';

/** Filters of the admin list (page numbers start at 1). */
export interface AccountsQuery {
  search: string;
  status: AccountStatus | '';
  role: AccountRole | '';
  page: number;
  size: number;
  sort: 'createdAt,desc' | 'createdAt,asc' | 'lastName,asc' | 'lastName,desc';
}
