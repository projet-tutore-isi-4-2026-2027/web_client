import { Component, input } from '@angular/core';
import { CardModule } from 'primeng/card';
import { IllustrationComponent } from '../../../../../core/ui/illustration.component';
import { EndpointMissingNoticeComponent } from '../../components/endpoint-missing-notice/endpoint-missing-notice.component';

/**
 * TODO "endpoint backend absent": pages planned by the specification (22.6) that the identity service
 * does not serve yet. No call is made. Title and description come from the route data.
 */
@Component({
  selector: 'app-pending-feature-page',
  imports: [CardModule, EndpointMissingNoticeComponent, IllustrationComponent],
  template: `
    <div class="lw-page">
      <header class="lw-page-header">
        <h1>{{ title() }}</h1>
      </header>
      <p-card>
        <div class="lw-state">
          <app-illustration name="pause" [size]="180" />
          <h2>Bientôt disponible</h2>
          <app-endpoint-missing-notice [description]="description()" />
        </div>
      </p-card>
    </div>
  `,
})
export class PendingFeaturePage {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
