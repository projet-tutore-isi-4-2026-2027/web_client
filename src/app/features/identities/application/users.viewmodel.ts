import { Injectable, inject, signal } from '@angular/core';
import { AccountListItem, AccountsListQuery } from '../../accounts/application/account.model';
import { IdentityStatus, Role } from '../../auth/application/auth.model';
import { NormalizedApiError } from '../../../core/errors/error.model';
import { AdminIdentityDetail } from '../models/identity.model';
import { AccountService } from '../../accounts/application/account.service';
import { AuthService } from '../../auth/application/auth.service';
import { IdentityService } from '../infrastructure/api/identity.service';
import { SuspendIdentityUseCase } from './use-cases/suspend-identity.use-case';

@Injectable()
export class UsersViewModel {
  private readonly accountService = inject(AccountService);
  private readonly identityService = inject(IdentityService);
  private readonly authService = inject(AuthService);
  private readonly suspendIdentityUseCase = inject(SuspendIdentityUseCase);

  readonly currentAdminId = this.authService.getCurrentAdminId() ?? '';

  // État de la liste paginée
  readonly accounts = signal<AccountListItem[]>([]);
  readonly totalItems = signal(0);
  readonly page = signal(1);
  readonly size = signal(20);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // Filtres (search, status, role, sort)
  readonly searchQuery = signal('');
  readonly statusFilter = signal<IdentityStatus | ''>('');
  readonly roleFilter = signal<Role | ''>('');
  readonly sort = signal('createdAt,desc');

  // État des modales Suspension & Changement de rôle
  readonly selectedUser = signal<AccountListItem | null>(null);
  readonly isActionSubmitting = signal(false);

  readonly suspendDialogVisible = signal(false);
  readonly suspendReason = signal('');

  readonly roleDialogVisible = signal(false);
  readonly targetRole = signal<Role>('DRIVER');

  // État de la modale Recherche exacte Identity (GET /api/v1/identities)
  readonly lookupDialogVisible = signal(false);
  readonly lookupEmail = signal('');
  readonly lookupPhone = signal('');
  readonly lookupLoading = signal(false);
  readonly lookupError = signal<string | null>(null);
  readonly lookupResult = signal<AdminIdentityDetail | null>(null);

  async loadAccounts(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const query: AccountsListQuery = {
      search: this.searchQuery(),
      status: this.statusFilter(),
      role: this.roleFilter(),
      page: this.page(),
      size: this.size(),
      sort: this.sort()
    };

    try {
      const res = await this.accountService.getAccountsList(query);
      this.accounts.set(res.items);
      this.totalItems.set(res.page.totalItems);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de charger la liste des comptes.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async reloadFirstPage(): Promise<void> {
    this.page.set(1);
    await this.loadAccounts();
  }

  async changePage(newPage: number, newSize: number): Promise<void> {
    this.page.set(newPage);
    this.size.set(newSize);
    await this.loadAccounts();
  }

  // --- Suspension & Réactivation ---
  openSuspendDialog(user: AccountListItem): void {
    if (user.id === this.currentAdminId) return;
    this.selectedUser.set(user);
    this.suspendReason.set('');
    this.suspendDialogVisible.set(true);
  }

  async confirmSuspend(): Promise<void> {
    const user = this.selectedUser();
    const reason = this.suspendReason().trim();
    if (!user || !reason || reason.length > 500) return;

    this.isActionSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      await this.suspendIdentityUseCase.execute(user.id, reason);
      this.suspendDialogVisible.set(false);
      this.successMessage.set('Le compte est suspendu et ses sessions ont été révoquées.');
      await this.loadAccounts();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec de la suspension.');
    } finally {
      this.isActionSubmitting.set(false);
    }
  }

  async reactivateUser(user: AccountListItem): Promise<void> {
    this.isActionSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      await this.identityService.reactivateIdentity(user.id);
      this.successMessage.set('Le statut du compte est repassé à ACTIVE.');
      await this.loadAccounts();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec de la réactivation.');
    } finally {
      this.isActionSubmitting.set(false);
    }
  }

  // --- Changement de rôle ---
  openRoleDialog(user: AccountListItem): void {
    if (user.id === this.currentAdminId) return;
    this.selectedUser.set(user);
    this.targetRole.set(user.role === 'ADMIN' ? 'DRIVER' : 'ADMIN');
    this.roleDialogVisible.set(true);
  }

  async confirmRoleChange(): Promise<void> {
    const user = this.selectedUser();
    if (!user) return;

    this.isActionSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      await this.identityService.changeIdentityRole(user.id, this.targetRole());
      this.roleDialogVisible.set(false);
      this.successMessage.set(`Nouveau rôle attribué : ${this.targetRole()}.`);
      await this.loadAccounts();
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Échec du changement de rôle.');
    } finally {
      this.isActionSubmitting.set(false);
    }
  }

  // --- Recherche exacte Identity (GET /api/v1/identities?email=... ou ?phoneNumber=...) ---
  openExactLookup(): void {
    this.lookupEmail.set('');
    this.lookupPhone.set('');
    this.lookupError.set(null);
    this.lookupResult.set(null);
    this.lookupDialogVisible.set(true);
  }

  async executeExactLookup(): Promise<void> {
    const email = this.lookupEmail().trim();
    const phoneNumber = this.lookupPhone().trim();
    if (!email && !phoneNumber) return;

    if (email && phoneNumber) {
      this.lookupError.set('Renseignez soit l’adresse e-mail, soit le numéro de téléphone, mais pas les deux.');
      return;
    }

    this.lookupLoading.set(true);
    this.lookupError.set(null);
    this.lookupResult.set(null);

    try {
      const searchRes = await this.identityService.searchIdentityExact(
        email ? { email } : { phoneNumber }
      );

      if (searchRes.items.length === 0) {
        this.lookupError.set('Aucune identité trouvée pour cette recherche exacte.');
        return;
      }

      const detail = await this.identityService.getIdentityById(searchRes.items[0].id);
      this.lookupResult.set(detail);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.lookupError.set(apiErr.message || 'Erreur lors de la recherche exacte.');
    } finally {
      this.lookupLoading.set(false);
    }
  }

  resolvePhoto(photoUrl: string | null): string | null {
    return this.accountService.resolvePhotoUrl(photoUrl);
  }
}