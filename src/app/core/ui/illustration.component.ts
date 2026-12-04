import { Component, computed, input } from '@angular/core';

export type IllustrationName =
  | 'anticiper'
  | 'aucun-signalement'
  | 'code-sms'
  | 'communaute'
  | 'concentre'
  | 'erreur'
  | 'hors-connexion'
  | 'localisation'
  | 'notifications'
  | 'pause'
  | 'signalement-envoye'
  | 'trajet-sur';

/** LightWay illustration, light or dark version following the system colour scheme. */
@Component({
  selector: 'app-illustration',
  template: `
    <picture>
      <source [srcset]="dark()" media="(prefers-color-scheme: dark)" />
      <img [src]="light()" [alt]="alt()" [width]="size()" [height]="size() * 0.8" />
    </picture>
  `,
  styles: `
    :host {
      display: inline-block;
      line-height: 0;
    }
    img {
      max-width: 100%;
      height: auto;
    }
  `,
})
export class IllustrationComponent {
  readonly name = input.required<IllustrationName>();
  readonly size = input(160);
  readonly alt = input('');

  readonly light = computed(() => `illustrations/clair/${this.name()}.svg`);
  readonly dark = computed(() => `illustrations/sombre/${this.name()}.svg`);
}
