import { Locale } from '../../../../core/i18n/locale';

export interface ProfileUpdate {
  firstName: string;
  lastName: string;
  locale: Locale;
}
