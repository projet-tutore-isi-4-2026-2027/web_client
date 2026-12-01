export type FieldErrorCode =
  | 'REQUIRED'
  | 'INVALID_FORMAT'
  | 'TOO_SHORT'
  | 'TOO_LONG'
  | 'OUT_OF_RANGE'
  | 'INVALID_VALUE';

export interface FieldValidationError {
  field: string;
  code: FieldErrorCode | string;
  message?: string;
}

/**
 * Structure exacte retournée par le back-end (RFC 9457 + extensions LightWay section 5.4)
 */
export interface BackendProblemDetail {
  type: string;
  title: string;
  status: number;
  code: string;
  detail: string;
  instance: string;
  correlationId?: string;
  timestamp?: string;
  errors?: FieldValidationError[];
  retryAfterSeconds?: number; // Présent sur HTTP 429
  remainingAttempts?: number; // Présent sur AUTH_INVALID_CODE (HTTP 422)
}

/**
 * Erreur normalisée exposée par Axios aux Services, ViewModels et Composants
 */
export interface NormalizedApiError {
  status: number;
  code: string;
  message: string;
  correlationId?: string;
  fieldErrors: Record<string, string>;
  retryAfterSeconds?: number;
  remainingAttempts?: number;
}