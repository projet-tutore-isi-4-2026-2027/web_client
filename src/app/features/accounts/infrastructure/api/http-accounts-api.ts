import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../../../core/http/api-client';
import { AccountPage } from '../../application/ports/account-page';
import { AccountProfile } from '../../application/ports/account-profile';
import { AccountsApi } from '../../application/ports/accounts-api';
import { AccountsQuery } from '../../application/ports/accounts-query';
import { ProfileUpdate } from '../../application/ports/profile-update';
import { AccountPageDto, AccountResponseDto } from './accounts.dto';
import { AccountsMapper } from './accounts.mapper';

/** Adapter of AccountsApi on the gateway (/api/v1/accounts/**). */
@Injectable()
export class HttpAccountsApi extends AccountsApi {
  private readonly api = inject(ApiClient);

  async getMyProfile(): Promise<AccountProfile> {
    const { data } = await this.api.http.get<AccountResponseDto>('/accounts/me');
    return AccountsMapper.toProfile(data);
  }

  async updateMyProfile(update: ProfileUpdate, version: number): Promise<AccountProfile> {
    const { data } = await this.api.http.patch<AccountResponseDto>('/accounts/me', update, {
      headers: { 'If-Match': `"${version}"` },
    });
    return AccountsMapper.toProfile(data);
  }

  async uploadMyPhoto(file: File): Promise<AccountProfile> {
    const form = new FormData();
    form.append('file', file);
    const { data } = await this.api.http.put<AccountResponseDto>('/accounts/me/photo', form);
    return AccountsMapper.toProfile(data);
  }

  async deleteMyPhoto(): Promise<AccountProfile> {
    const { data } = await this.api.http.delete<AccountResponseDto>('/accounts/me/photo');
    return AccountsMapper.toProfile(data);
  }

  async loadPhoto(photoPath: string): Promise<string> {
    const { data } = await this.api.http.get<Blob>(photoPath, { responseType: 'blob' });
    return URL.createObjectURL(data);
  }

  async listAccounts(query: AccountsQuery): Promise<AccountPage> {
    const params: Record<string, string | number> = {
      page: query.page,
      size: query.size,
      sort: query.sort,
    };
    if (query.search.trim()) params['search'] = query.search.trim();
    if (query.status) params['status'] = query.status;
    if (query.role) params['role'] = query.role;
    const { data } = await this.api.http.get<AccountPageDto>('/accounts', { params });
    return AccountsMapper.toPage(data);
  }

  async getAccount(id: string): Promise<AccountProfile> {
    const { data } = await this.api.http.get<AccountResponseDto>(
      `/accounts/${encodeURIComponent(id)}`,
    );
    return AccountsMapper.toProfile(data);
  }
}
