export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'IDEMPOTENCY_CONFLICT'
  | 'INVALID_TRANSITION'
  | 'ASSIGNMENT_CONFLICT'
  | 'RATE_LIMITED'
  | 'EXTERNAL_SERVICE_ERROR'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly statusCode: number;
  public readonly fieldErrors?: Record<string, string[]>;
  public readonly safeMessage: string;

  constructor(params: {
    code: AppErrorCode;
    statusCode: number;
    safeMessage: string;
    internalMessage?: string;
    fieldErrors?: Record<string, string[]>;
  }) {
    super(params.internalMessage ?? params.safeMessage);
    this.name = 'AppError';
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.safeMessage = params.safeMessage;
    this.fieldErrors = params.fieldErrors;
  }
}

export function toSafeErrorPayload(error: unknown): {
  statusCode: number;
  body: {
    error: {
      code: AppErrorCode;
      message: string;
      fieldErrors?: Record<string, string[]>;
    };
  };
} {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      body: {
        error: {
          code: error.code,
          message: error.safeMessage,
          ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
        },
      },
    };
  }

  return {
    statusCode: 500,
    body: {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred. Please try again later.',
      },
    },
  };
}
