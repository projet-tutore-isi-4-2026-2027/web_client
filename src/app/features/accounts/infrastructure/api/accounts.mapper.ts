import { AccountListItem } from '../../application/ports/account-list-item';
import { AccountPage } from '../../application/ports/account-page';
import { AccountProfile } from '../../application/ports/account-profile';
import { AccountListItemDto, AccountPageDto, AccountResponseDto } from './accounts.dto';

const API_PREFIX = '/api/v1';

export class AccountsMapper {
  static toProfile(dto: AccountResponseDto): AccountProfile {
    return {
      id: dto.id,
      firstName: dto.firstName,
      lastName: dto.lastName,
      locale: dto.locale === 'en' ? 'en' : 'fr',
      photoPath: AccountsMapper.toApiPath(dto.photoUrl),
      profileCompleted: dto.profileCompleted,
      role: dto.role,
      status: dto.status,
      createdAt: new Date(dto.createdAt),
      updatedAt: new Date(dto.updatedAt),
      version: dto.version,
    };
  }

  static toPage(dto: AccountPageDto): AccountPage {
    return {
      items: dto.items.map((item) => AccountsMapper.toListItem(item)),
      totalItems: dto.page.totalItems,
    };
  }

  private static toListItem(dto: AccountListItemDto): AccountListItem {
    return {
      id: dto.id,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role,
      status: dto.status,
      createdAt: new Date(dto.createdAt),
    };
  }

  /** The server returns /api/v1/accounts/{id}/photo?v=...: relative to the API base URL of the client. */
  private static toApiPath(photoUrl: string | null): string | null {
    if (!photoUrl) return null;
    return photoUrl.startsWith(API_PREFIX) ? photoUrl.slice(API_PREFIX.length) : photoUrl;
  }
}
