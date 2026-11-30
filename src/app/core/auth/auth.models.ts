import { HttpErrorResponse } from '@angular/common/http';

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface ConfirmPasswordResetRequest {
  token: string;
  newPassword: string;
}

export function mapApiErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Une erreur inattendue est survenue.';
  }

  const apiError = error.error as
    | { message?: string; error?: string; code?: string }
    | null
    | undefined;

  if (apiError?.message) {
    return apiError.message;
  }
  if (apiError?.error) {
    return apiError.error;
  }

  switch (error.status) {
    case 0:
      return 'Impossible de contacter le serveur.';
    case 400:
      return 'Les informations envoyées sont invalides.';
    case 401:
      return 'Adresse e-mail ou mot de passe incorrect.';
    case 403:
      return 'Accès refusé.';
    case 404:
      return 'Service introuvable.';
    case 429:
      return 'Trop de tentatives. Veuillez réessayer plus tard.';
    default:
      return 'Une erreur est survenue. Veuillez réessayer.';
  }
}
