/** Error body of every LightWay service (application/problem+json, architecture 21.1). */
export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  code: string;
  correlationId: string;
  timestamp: string;
  errors: ProblemFieldError[];
}

export interface ProblemFieldError {
  field: string;
  code: 'REQUIRED' | 'INVALID_FORMAT' | 'OUT_OF_RANGE' | 'INVALID' | string;
  message?: string;
}
