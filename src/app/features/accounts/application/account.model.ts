import { IdentityStatus, LocaleCode, Role } from '../../auth/application/auth.model';
import { OffsetPageMeta } from '../../identities/models/identity.model';

export interface AccountProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  locale: LocaleCode;
  photoUrl: string | null;
  profileCompleted: boolean;
  role: Role;
  status: IdentityStatus;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface UpdateAccountProfileRequest {
  firstName?: string;
  lastName?: string;
  locale?: LocaleCode;
}

export interface AccountListItem {
  id: string;
  firstName: string | null;
  lastName: string | null;
  role: Role;
  status: IdentityStatus;
  photoUrl: string | null;
  createdAt: string;
}

export interface PagedAccountsResponse {
  items: AccountListItem[];
  page: OffsetPageMeta;
}

export interface AccountsListQuery {
  search?: string;
  status?: IdentityStatus | '';
  role?: Role | '';
  page?: number;
  size?: number;
  sort?: string; // ex: 'createdAt,desc' ou 'lastName,asc'
}