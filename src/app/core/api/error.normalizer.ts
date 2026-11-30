import axios, { AxiosError } from 'axios';
import { BackendProblemDetail, NormalizedApiError } from '../models/error.model';

const ERROR_MESSAGES_FR: Record<string, string> = {
  VALIDATION_FAILED: 'Les données saisies sont invalides. Vérifiez les champs du formulaire.',
  AUTH_UNAUTHENTICATED: 'Session expirée ou non authentifiée. Veuillez vous reconnecter.',
  AUTH_TOKEN_EXPIRED: 'Votre jeton d’accès a expiré.',
  AUTH_FORBIDDEN: 'Accès refusé : droits administrateur insuffisants.',
  AUTH_INVALID_CREDENTIALS: 'Adresse e-mail ou mot de passe incorrect.',
  AUTH_LOGIN_TEMPORARILY_LOCKED: 'Trop de tentatives échouées. Compte temporairement bloqué (15 min).',
  AUTH_EMAIL_NOT_VERIFIED: 'Votre adresse e-mail n’est pas encore confirmée.',
  AUTH_ACCOUNT_SUSPENDED: 'Ce compte administrateur a été suspendu.',
  AUTH_ADMIN_CLIENT_FORBIDDEN: 'Accès refusé : seuls les comptes avec le rôle ADMIN peuvent accéder à cette plateforme.',
  AUTH_INVALID_REFRESH_TOKEN: 'Session invalide ou expirée. Reconnectez-vous.',
  AUTH_REFRESH_TOKEN_REUSED: 'Activité suspecte détectée sur la session. Reconnectez-vous.',
  AUTH_INVALID_RESET_TOKEN: 'Le lien de réinitialisation est invalide ou a expiré.',
  AUTH_CURRENT_PASSWORD_INVALID: 'Le mot de passe actuel saisi est incorrect.',
  IDENTITY_NOT_FOUND: 'Identité utilisateur introuvable.',
  IDENTITY_ALREADY_SUSPENDED: 'Cette identité est déjà suspendue.',
  IDENTITY_NOT_SUSPENDED: 'Cette identité n’est pas suspendue.',
  IDENTITY_INVALID_STATUS: 'Action impossible dans le statut actuel de ce compte.',
  IDENTITY_SELF_ADMINISTRATION_FORBIDDEN: 'Vous ne pouvez pas effectuer cette action sur votre propre compte.',
  IDENTITY_LAST_ADMIN: 'Action impossible : il doit rester au moins un administrateur actif.',
  SESSION_NOT_FOUND: 'Session introuvable ou déjà révoquée.',
  ACCOUNT_NOT_FOUND: 'Profil utilisateur introuvable.',
  ACCOUNT_VERSION_CONFLICT: 'Ce profil a été modifié entre-temps. Rechargez la page.',
  ACCOUNT_NOT_EDITABLE: 'Ce compte est en cours de suppression ou supprimé et ne peut pas être modifié.',
  ACCOUNT_PHOTO_NOT_FOUND: 'Aucune photo de profil enregistrée.',
  ACCOUNT_PHOTO_TOO_LARGE: 'La photo dépasse la taille maximale autorisée de 5 Mo.',
  ACCOUNT_PHOTO_UNSUPPORTED_TYPE: 'Format d’image non supporté (utilisez JPEG, PNG ou WebP).',
  SERVICE_UNAVAILABLE: 'Service temporairement indisponible. Réessayez dans quelques instants.',
  INTERNAL_ERROR: 'Une erreur interne est survenue sur le serveur.'
};

export function normalizeAxiosError(error: unknown): NormalizedApiError {
  if (!axios.isAxiosError(error)) {
    return {
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      fieldErrors: {}
    };
  }

  const axiosErr = error as AxiosError<BackendProblemDetail>;

  // Erreur réseau (service 8081 ou 8082 injoignable, CORS, timeout)
  if (!axiosErr.response) {
    return {
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Impossible de joindre le serveur LightWay. Vérifiez votre connexion ou l’état des services.',
      fieldErrors: {}
    };
  }

  const { status, data } = axiosErr.response;
  const code = data?.code || `HTTP_${status}`;
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(data?.errors)) {
    for (const err of data.errors) {
      if (err.field) {
        fieldErrors[err.field] = err.message || err.code;
      }
    }
  }

  let message = ERROR_MESSAGES_FR[code] || data?.detail || data?.title || 'Erreur lors de la communication avec le serveur.';

  if (status === 429 && data?.retryAfterSeconds) {
    message = `${message} Réessayez dans ${data.retryAfterSeconds} seconde(s).`;
  }

  return {
    status,
    code,
    message,
    correlationId: data?.correlationId,
    fieldErrors,
    retryAfterSeconds: data?.retryAfterSeconds,
    remainingAttempts: data?.remainingAttempts
  };
}