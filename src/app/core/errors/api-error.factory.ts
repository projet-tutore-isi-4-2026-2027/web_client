import { isAxiosError } from 'axios';
import { Locale } from '../i18n/locale';
import { ApiError } from './api-error';
import { ErrorCatalog } from './error-catalog';
import { ProblemDetail } from './problem-detail';

/**
 * Any failure (axios, problem+json, empty 401 of the gateway, network) -> ApiError.
 * Only the `code` field is used; unknown code -> generic message from the HTTP status.
 */
export class ApiErrorFactory {
  static from(error: unknown, locale: Locale): ApiError {
    if (error instanceof ApiError) return error;
    if (!isAxiosError(error)) {
      return new ApiError(0, 'UNKNOWN_ERROR', ErrorCatalog.message(null, 500, locale));
    }
    if (!error.response) {
      return new ApiError(0, 'NETWORK_ERROR', ErrorCatalog.message('NETWORK_ERROR', 0, locale));
    }
    const status = error.response.status;
    const body = ApiErrorFactory.problemOf(error.response.data);
    const code = body?.code ?? `HTTP_${status}`;
    const fieldErrors: Record<string, string> = {};
    for (const item of body?.errors ?? []) {
      // A field may be reported several times: the first rule is enough to display
      if (item.field && !(item.field in fieldErrors)) {
        fieldErrors[item.field] = ErrorCatalog.fieldMessage(item.code, locale);
      }
    }
    return new ApiError(
      status,
      code,
      ErrorCatalog.message(body?.code ?? null, status, locale),
      fieldErrors,
      body?.correlationId ?? null,
    );
  }

  static clientSide(code: string, status: number, locale: Locale): ApiError {
    return new ApiError(status, code, ErrorCatalog.message(code, status, locale));
  }

  private static problemOf(data: unknown): Partial<ProblemDetail> | null {
    // The 401 of the gateway has an empty body
    return typeof data === 'object' &&
      data !== null &&
      typeof (data as ProblemDetail).code === 'string'
      ? (data as ProblemDetail)
      : null;
  }
}
