import { Injectable } from '@angular/core';
import { identityApi } from '../../../../core/http/axios.client';
import { Role } from '../../../auth/application/auth.model';
import {
  AdminIdentityDetail,
  AdminSecurityEventsQuery,
  ChangePasswordRequest,
  ChangeRoleRequest,
  ChangeRoleResponse,
  CursorSecurityEventsResponse,
  IdentityMeResponse,
  IdentitySearchResponse,
  PagedSecurityEventsResponse,
  ReactivateIdentityResponse,
  SessionListResponse,
  SuspendIdentityRequest,
  SuspendIdentityResponse
} from '../../models/identity.model';

@Injectable({ providedIn: 'root' })
export class IdentityService {
  // --- Identité & sécurité de l'utilisateur connecté (Section 6.4) ---

  async getMyIdentity(): Promise<IdentityMeResponse> {
    const { data } = await identityApi.get<IdentityMeResponse>('/api/v1/identities/me');
    return data;
  }

  async changeMyPassword(payload: ChangePasswordRequest): Promise<void> {
    await identityApi.put('/api/v1/identities/me/password', payload);
  }

  async getMySecurityEvents(cursor?: string, limit = 20): Promise<CursorSecurityEventsResponse> {
    const { data } = await identityApi.get<CursorSecurityEventsResponse>(
      '/api/v1/identities/me/security-events',
      { params: { ...(cursor ? { cursor } : {}), limit } }
    );
    return data;
  }

  // --- Sessions actives (Section 6.3) ---

  async getMySessions(): Promise<SessionListResponse> {
    const { data } = await identityApi.get<SessionListResponse>('/api/v1/sessions');
    return data;
  }

  async revokeSession(sessionId: string): Promise<void> {
    await identityApi.delete(`/api/v1/sessions/${sessionId}`);
  }

  async revokeAllSessions(): Promise<void> {
    await identityApi.delete('/api/v1/sessions');
  }

  // --- Administration des identités & audit global (Section 6.5) ---

  async getIdentityById(id: string): Promise<AdminIdentityDetail> {
    const { data } = await identityApi.get<AdminIdentityDetail>(`/api/v1/identities/${id}`);
    return data;
  }

  async searchIdentityExact(params: { email?: string; phoneNumber?: string }): Promise<IdentitySearchResponse> {
    const { data } = await identityApi.get<IdentitySearchResponse>('/api/v1/identities', {
      params: params.email ? { email: params.email.trim().toLowerCase() } : { phoneNumber: params.phoneNumber?.trim() }
    });
    return data;
  }

  async suspendIdentity(id: string, reason: string): Promise<SuspendIdentityResponse> {
    const payload: SuspendIdentityRequest = { reason: reason.trim() };
    const { data } = await identityApi.put<SuspendIdentityResponse>(
      `/api/v1/identities/${id}/suspension`,
      payload
    );
    return data;
  }

  async reactivateIdentity(id: string): Promise<ReactivateIdentityResponse> {
    const { data } = await identityApi.delete<ReactivateIdentityResponse>(
      `/api/v1/identities/${id}/suspension`
    );
    return data;
  }

  async changeIdentityRole(id: string, role: Role): Promise<ChangeRoleResponse> {
    const payload: ChangeRoleRequest = { role };
    const { data } = await identityApi.put<ChangeRoleResponse>(
      `/api/v1/identities/${id}/role`,
      payload
    );
    return data;
  }

  async getGlobalSecurityEvents(query: AdminSecurityEventsQuery): Promise<PagedSecurityEventsResponse> {
    const cleanParams: Record<string, string | number> = {};
    if (query.userId?.trim()) cleanParams['userId'] = query.userId.trim();
    if (query.type?.trim()) cleanParams['type'] = query.type.trim();
    if (query.from?.trim()) cleanParams['from'] = query.from.trim();
    if (query.to?.trim()) cleanParams['to'] = query.to.trim();
    cleanParams['page'] = query.page ?? 1;
    cleanParams['size'] = query.size ?? 20;

    const { data } = await identityApi.get<PagedSecurityEventsResponse>('/api/v1/security-events', {
      params: cleanParams
    });
    return data;
  }
}