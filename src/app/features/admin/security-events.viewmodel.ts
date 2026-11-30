import { Injectable, inject, signal } from '@angular/core';
import { NormalizedApiError } from '../../core/models/error.model';
import { AdminSecurityEventsQuery, SecurityEventItem } from '../../core/models/identity.model';
import { IdentityService } from '../../core/services/identity.service';

@Injectable()
export class SecurityEventsViewModel {
  private readonly identityService = inject(IdentityService);

  readonly events = signal<SecurityEventItem[]>([]);
  readonly totalItems = signal(0);
  readonly page = signal(1);
  readonly size = signal(20);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // Filtres liés aux contrôles UI
  readonly userIdFilter = signal('');
  readonly typeFilter = signal('');
  readonly fromDate = signal<Date | null>(null);
  readonly toDate = signal<Date | null>(null);

  async loadEvents(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const query: AdminSecurityEventsQuery = {
      userId: this.userIdFilter(),
      type: this.typeFilter(),
      from: this.fromDate() ? this.fromDate()!.toISOString() : undefined,
      to: this.toDate() ? this.toDate()!.toISOString() : undefined,
      page: this.page(),
      size: this.size()
    };

    try {
      const res = await this.identityService.getGlobalSecurityEvents(query);
      this.events.set(res.items);
      this.totalItems.set(res.page.totalItems);
    } catch (err) {
      const apiErr = err as NormalizedApiError;
      this.errorMessage.set(apiErr.message || 'Impossible de charger le journal de sécurité.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async reloadFirstPage(): Promise<void> {
    this.page.set(1);
    await this.loadEvents();
  }

  async changePage(newPage: number, newSize: number): Promise<void> {
    this.page.set(newPage);
    this.size.set(newSize);
    await this.loadEvents();
  }

  async resetFilters(): Promise<void> {
    this.userIdFilter.set('');
    this.typeFilter.set('');
    this.fromDate.set(null);
    this.toDate.set(null);
    await this.reloadFirstPage();
  }
}