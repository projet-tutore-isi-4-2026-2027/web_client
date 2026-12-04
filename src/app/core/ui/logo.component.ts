import { Component, input } from '@angular/core';

/** LightWay logo (design document 6.3.1): version for light or dark background, following the scheme. */
@Component({
  selector: 'app-logo',
  template: `
    <picture>
      <source
        [srcset]="'logo/lightway-' + variant() + '-couleur-fond-sombre.svg'"
        media="(prefers-color-scheme: dark)"
      />
      <img
        [src]="'logo/lightway-' + variant() + '-couleur-fond-clair.svg'"
        alt="LightWay"
        [style.height.px]="height()"
      />
    </picture>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
    }
    img {
      width: auto;
    }
  `,
})
export class LogoComponent {
  readonly variant = input<'logo-horizontal' | 'symbole'>('logo-horizontal');
  readonly height = input(28);
}
