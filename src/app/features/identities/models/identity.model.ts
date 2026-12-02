import { ClientType, IdentityStatus, LoginMethod, Platform, Role } from '../../auth/application/auth.model';

export interface SessionItem {
  id: string;
  clientType: ClientType;
  deviceName: string | null;
  platform: Platform;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
}

export interface SessionListResponse {
  items: SessionItem[];
}

export interface IdentityMeResponse {
  id: string;
  role: Role;
  status: IdentityStatus;
  phoneNumber: string | null;
  email: string | null;
  emailVerified: boolean;
  hasPassword: boolean;
  googleAccount: { email: string } | null;
  deletionScheduledAt: string | null;
  createdAt: string;
}

export interface AdminIdentityDetail extends IdentityMeResponse {
  suspendedAt: string | null;
  suspensionReason: string | null;
  lastLoginAt: string | null;
}

export interface IdentitySearchItem {
  id: string;
  role: Role;
  status: IdentityStatus;
}

export interface IdentitySearchResponse {
  items: IdentitySearchItem[];
}

export interface SuspendIdentityRequest {
  reason: string;
}

export interface SuspendIdentityResponse {
  id: string;
  status: 'SUSPENDED';
  suspendedAt: string;
  suspensionReason: string;
}

export interface ReactivateIdentityResponse {
  id: string;
  status: 'ACTIVE';
}

export interface ChangeRoleRequest {
  role: Role;
}

export interface ChangeRoleResponse {
  id: string;
  role: Role;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface SecurityEventItem {
  id: string;
  userId?: string | null;
  actorId?: string | null;
  type: string;
  occurredAt: string;
  loginMethod: LoginMethod | null;
  deviceName: string | null;
  platform: Platform | null;
  ipAddress: string | null;
}

export interface CursorPageMeta {
  nextCursor: string | null;
  limit: number;
}

export interface CursorSecurityEventsResponse {
  items: SecurityEventItem[];
  page: CursorPageMeta;
}

export interface OffsetPageMeta {
  number: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface PagedSecurityEventsResponse {
  items: SecurityEventItem[];
  page: OffsetPageMeta;
}

export interface AdminSecurityEventsQuery {
  userId?: string;
  type?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}