import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { accountsApi } from '../../../core/http/axios.client';
import {
  AccountProfile,
  AccountsListQuery,
  PagedAccountsResponse,
  UpdateAccountProfileRequest
} from './account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  async getMyProfile(): Promise<AccountProfile> {
    const { data } = await accountsApi.get<AccountProfile>('/api/v1/accounts/me');
    return data;
  }

  async updateMyProfile(payload: UpdateAccountProfileRequest, version?: number): Promise<AccountProfile> {
    const { data } = await accountsApi.patch<AccountProfile>('/api/v1/accounts/me', payload, {
      headers: version !== undefined ? { 'If-Match': String(version) } : undefined
    });
    return data;
  }

  async uploadMyPhoto(file: File): Promise<AccountProfile> {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await accountsApi.put<AccountProfile>('/api/v1/accounts/me/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  }

  async deleteMyPhoto(): Promise<AccountProfile> {
    const { data } = await accountsApi.delete<AccountProfile>('/api/v1/accounts/me/photo');
    return data;
  }

  async getAccountsList(query: AccountsListQuery): Promise<PagedAccountsResponse> {
    const cleanParams: Record<string, string | number> = {
      page: query.page ?? 1,
      size: query.size ?? 20,
      sort: query.sort ?? 'createdAt,desc'
    };

    if (query.search?.trim()) cleanParams['search'] = query.search.trim();
    if (query.status) cleanParams['status'] = query.status;
    if (query.role) cleanParams['role'] = query.role;

    const { data } = await accountsApi.get<PagedAccountsResponse>('/api/v1/accounts', {
      params: cleanParams
    });
    return data;
  }

  async getAccountById(id: string): Promise<AccountProfile> {
    const { data } = await accountsApi.get<AccountProfile>(`/api/v1/accounts/${id}`);
    return data;
  }

  resolvePhotoUrl(photoUrl: string | null | undefined): string | null {
    if (!photoUrl) return null;
    if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
      return photoUrl;
    }
    return `${environment.accountsUrl}${photoUrl}`;
  }
}