import { Component, input } from '@angular/core';

/** Placeholder of a page planned by the specification whose backend endpoint does not exist yet. */
@Component({
  selector: 'app-endpoint-missing-notice',
  template: `
    <p class="lw-muted">{{ description() }}</p>
    <span class="p-tag lw-tag-unconfirmed">Endpoint backend absent</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      max-width: 440px;
    }
  `,
})
export class EndpointMissingNoticeComponent {
  readonly description = input.required<string>();
}
