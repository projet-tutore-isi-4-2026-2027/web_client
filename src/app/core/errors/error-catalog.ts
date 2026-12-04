import { Locale } from '../i18n/locale';

type Messages = Record<Locale, string>;

/** Business code -> displayed message. The `detail` of the server (always English) is never shown. */
const BY_CODE: Record<string, Messages> = {
  // Common
  VALIDATION_FAILED: { fr: 'Certains champs sont invalides.', en: 'Some fields are invalid.' },
  MALFORMED_REQUEST: { fr: 'La requête est mal formée.', en: 'The request is malformed.' },
  NOT_FOUND: { fr: 'Ressource introuvable.', en: 'Resource not found.' },
  METHOD_NOT_ALLOWED: { fr: 'Opération non autorisée.', en: 'Operation not allowed.' },
  UNSUPPORTED_MEDIA_TYPE: {
    fr: 'Format de requête non supporté.',
    en: 'Unsupported request format.',
  },
  CONCURRENT_MODIFICATION: {
    fr: 'Deux opérations simultanées sont entrées en conflit. Réessayez.',
    en: 'Two simultaneous operations conflicted. Please retry.',
  },
  DATA_CONFLICT: { fr: 'Conflit avec une donnée existante.', en: 'Conflict with existing data.' },
  INTERNAL_ERROR: { fr: 'Une erreur interne est survenue.', en: 'An internal error occurred.' },
  SERVICE_UNAVAILABLE: {
    fr: 'Service temporairement indisponible. Réessayez dans un instant.',
    en: 'Service temporarily unavailable. Please retry shortly.',
  },
  NETWORK_ERROR: {
    fr: 'Impossible de joindre le serveur LightWay. Vérifiez votre connexion.',
    en: 'Cannot reach the LightWay server. Check your connection.',
  },
  // Identity: login and session
  AUTH_INVALID_EMAIL: { fr: 'Adresse e-mail invalide.', en: 'Invalid e-mail address.' },
  AUTH_INVALID_CREDENTIALS: {
    fr: 'Adresse e-mail ou mot de passe incorrect.',
    en: 'Incorrect e-mail or password.',
  },
  AUTH_LOGIN_TEMPORARILY_LOCKED: {
    fr: 'Trop de tentatives échouées. Réessayez dans 15 minutes.',
    en: 'Too many failed attempts. Try again in 15 minutes.',
  },
  AUTH_EMAIL_NOT_VERIFIED: {
    fr: 'Cette adresse e-mail n’a pas encore été confirmée.',
    en: 'This e-mail address has not been confirmed yet.',
  },
  AUTH_ACCOUNT_SUSPENDED: { fr: 'Ce compte est suspendu.', en: 'This account is suspended.' },
  AUTH_CLIENT_NOT_ALLOWED: {
    fr: 'Ce compte n’est pas administrateur : utilisez l’application mobile LightWay.',
    en: 'This account is not an administrator: use the LightWay mobile app.',
  },
  AUTH_INVALID_REFRESH_TOKEN: {
    fr: 'Votre session est invalide. Reconnectez-vous.',
    en: 'Your session is invalid. Please log in again.',
  },
  AUTH_SESSION_EXPIRED: {
    fr: 'Votre session a expiré. Reconnectez-vous.',
    en: 'Your session has expired. Please log in again.',
  },
  AUTH_SESSION_REVOKED: {
    fr: 'Votre session a été fermée. Reconnectez-vous.',
    en: 'Your session was closed. Please log in again.',
  },
  AUTH_REFRESH_TOKEN_REUSED: {
    fr: 'Activité suspecte détectée : la session a été fermée. Reconnectez-vous.',
    en: 'Suspicious activity detected: the session was closed. Please log in again.',
  },
  AUTH_UNAUTHENTICATED: { fr: 'Veuillez vous reconnecter.', en: 'Please log in again.' },
  AUTH_TOKEN_EXPIRED: {
    fr: 'Votre session a expiré. Reconnectez-vous.',
    en: 'Your session has expired. Please log in again.',
  },
  AUTH_ACCESS_DENIED: { fr: 'Accès refusé.', en: 'Access denied.' },
  // Identity: password change
  AUTH_CURRENT_PASSWORD_INVALID: {
    fr: 'Le mot de passe actuel est incorrect.',
    en: 'The current password is incorrect.',
  },
  AUTH_WEAK_PASSWORD: {
    fr: 'Mot de passe trop faible : 12 caractères minimum pour un administrateur, 72 octets maximum.',
    en: 'Password too weak: at least 12 characters for an administrator, 72 bytes at most.',
  },
  IDENTITY_NO_PASSWORD: {
    fr: 'Ce compte n’a pas de mot de passe à modifier.',
    en: 'This account has no password to change.',
  },
  AUTH_INVALID_RESET_TOKEN: {
    fr: 'Ce lien de réinitialisation est invalide, a expiré ou a déjà servi. Demandez-en un nouveau.',
    en: 'This reset link is invalid, has expired or was already used. Ask for a new one.',
  },
  IDENTITY_NOT_FOUND: { fr: 'Identité introuvable.', en: 'Identity not found.' },
  // Client side
  SESSION_NOT_ADMIN: {
    fr: 'Le jeton reçu n’est pas un jeton d’administration (aud lightway-admin, rôle ADMIN).',
    en: 'The token received is not an administration token (aud lightway-admin, role ADMIN).',
  },
  // Accounts
  ACCOUNT_NOT_FOUND: { fr: 'Profil introuvable.', en: 'Profile not found.' },
  ACCOUNT_VERSION_CONFLICT: {
    fr: 'Ce profil a été modifié entre-temps. Rechargez la page.',
    en: 'This profile was changed in the meantime. Reload the page.',
  },
  ACCOUNT_NOT_EDITABLE: {
    fr: 'Ce compte est en cours de suppression et ne peut plus être modifié.',
    en: 'This account is being deleted and can no longer be edited.',
  },
  ACCOUNT_PHOTO_NOT_FOUND: { fr: 'Aucune photo de profil.', en: 'No profile photo.' },
  ACCOUNT_PHOTO_TOO_LARGE: { fr: 'La photo dépasse 5 Mo.', en: 'The photo exceeds 5 MB.' },
  ACCOUNT_PHOTO_UNSUPPORTED_TYPE: {
    fr: 'Format d’image non supporté (JPEG, PNG ou WebP).',
    en: 'Unsupported image format (JPEG, PNG or WebP).',
  },
};

/** Generic message chosen from the HTTP status when the code is unknown (architecture 22.3). */
const BY_STATUS: Record<number, Messages> = {
  0: BY_CODE['NETWORK_ERROR'],
  400: { fr: 'La requête est invalide.', en: 'The request is invalid.' },
  401: { fr: 'Veuillez vous reconnecter.', en: 'Please log in again.' },
  403: { fr: 'Accès refusé.', en: 'Access denied.' },
  404: BY_CODE['NOT_FOUND'],
  409: { fr: 'Conflit : réessayez.', en: 'Conflict: please retry.' },
  413: { fr: 'Le fichier est trop volumineux.', en: 'The file is too large.' },
  415: BY_CODE['UNSUPPORTED_MEDIA_TYPE'],
  422: { fr: 'L’opération a été refusée.', en: 'The operation was refused.' },
  429: {
    fr: 'Trop de tentatives. Réessayez plus tard.',
    en: 'Too many attempts. Try again later.',
  },
};

const SERVER_ERROR: Messages = BY_CODE['INTERNAL_ERROR'];
const UNAVAILABLE: Messages = BY_CODE['SERVICE_UNAVAILABLE'];

const FIELD_CODES: Record<string, Messages> = {
  REQUIRED: { fr: 'Champ obligatoire.', en: 'Required field.' },
  INVALID_FORMAT: { fr: 'Format incorrect.', en: 'Invalid format.' },
  OUT_OF_RANGE: { fr: 'Longueur ou valeur hors limites.', en: 'Length or value out of range.' },
  INVALID: { fr: 'Valeur invalide.', en: 'Invalid value.' },
};

export class ErrorCatalog {
  static message(code: string | null, status: number, locale: Locale): string {
    const known = code ? BY_CODE[code] : undefined;
    if (known) return known[locale];
    const byStatus =
      BY_STATUS[status] ??
      (status === 502 || status === 503 || status === 504
        ? UNAVAILABLE
        : status >= 500
          ? SERVER_ERROR
          : BY_STATUS[400]);
    return byStatus[locale];
  }

  static fieldMessage(fieldCode: string, locale: Locale): string {
    return (FIELD_CODES[fieldCode] ?? FIELD_CODES['INVALID'])[locale];
  }
}
