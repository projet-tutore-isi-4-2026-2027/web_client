/** Answers of the accounts service, as received (dates are ISO 8601 strings in UTC). */
export interface AccountResponseDto {
  id: string;
  firstName: string | null;
  lastName: string | null;
  locale: 'fr' | 'en';
  photoUrl: string | null;
  profileCompleted: boolean;
  role: 'DRIVER' | 'ADMIN';
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'PENDING_DELETION' | 'DELETED';
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface AccountListItemDto {
  id: string;
  firstName: string | null;
  lastName: string | null;
  role: AccountResponseDto['role'];
  status: AccountResponseDto['status'];
  photoUrl: string | null;
  createdAt: string;
}

export interface AccountPageDto {
  items: AccountListItemDto[];
  page: { number: number; size: number; totalItems: number; totalPages: number };
}
