import { Injectable, signal } from '@angular/core';
import { Locale } from './locale';

const STORAGE_KEY = 'lw_locale';

/** Displayed language: the profile preference when known, otherwise the browser's. Sent in Accept-Language. */
@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly current = signal<Locale>(LocaleService.initial());
  readonly locale = this.current.asReadonly();

  setLocale(locale: Locale): void {
    this.current.set(locale);
    localStorage.setItem(STORAGE_KEY, locale);
  }

  private static initial(): Locale {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
    return typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('en')
      ? 'en'
      : 'fr';
  }
}
