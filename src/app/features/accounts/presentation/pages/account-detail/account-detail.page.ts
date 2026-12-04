import { DatePipe } from '@angular/common';
import { Component, OnDestroy, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { AccountDetailStore } from '../../../application/state/account-detail.store';

/** /admin/accounts/:id: consultation of one account (GET /accounts/{id}). */
@Component({
  selector: 'app-account-detail-page',
  imports: [
    DatePipe,
    RouterLink,
    CardModule,
    AvatarModule,
    TagModule,
    MessageModule,
    SkeletonModule,
  ],
  providers: [AccountDetailStore],
  styles: `
    .back {
      color: var(--lw-on-surface-variant);
      display: inline-flex;
      gap: 0.375rem;
      align-items: center;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
  `,
  templateUrl: './account-detail.page.html',
})
export class AccountDetailPage implements OnDestroy {
  readonly store = inject(AccountDetailStore);
  /** Route parameter :id (withComponentInputBinding). */
  readonly id = input.required<string>();

  constructor() {
    effect(() => void this.store.load(this.id()));
  }

  ngOnDestroy(): void {
    this.store.dispose();
  }
}
