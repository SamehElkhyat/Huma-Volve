export type FieldErrors = Record<string, string[]>;

/** Single error type thrown by every API call so UI code handles failures uniformly. */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
  get isForbidden() {
    return this.status === 403;
  }
  get isNotFound() {
    return this.status === 404;
  }
  get isValidation() {
    return this.status === 422;
  }
  get isNetwork() {
    return this.status === 0;
  }

  /** First message for a given field (supports nested keys such as `members.0.role_in_team`). */
  fieldMessage(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

export function isApiError(e: unknown): e is ApiError {
  return e instanceof ApiError;
}

export function errorMessage(e: unknown, fallback = "Something went wrong. Please try again."): string {
  if (isApiError(e)) {
    if (e.isForbidden) return "You don't have permission to perform this action.";
    if (e.isNetwork) return "Cannot reach the server. Check your connection.";
    return e.message || fallback;
  }
  return e instanceof Error && e.message ? e.message : fallback;
}
