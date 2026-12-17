/**
 * Readable message from an HttpErrorResponse of the Route API.
 * Validation errors look like { message: "fail", errors: { msg: "Invalid email", param: "email" } },
 * so `errors.msg` must win over `message`, which is only the word "fail" there.
 * Other errors look like { statusMsg: "fail", message: "Incorrect email or password" }.
 */
export function errorMessage(err: any, fallback = 'Something went wrong, please try again'): string {
  const body = err?.error;
  const message = body?.errors?.msg || body?.message;
  if (message && message !== 'fail' && message !== 'error') return String(message).trim();
  if (err?.status === 0) return 'No internet connection, please try again';
  return fallback;
}

/** Builds the query string the Route API understands (skips empty values). */
export function toParams(obj: Record<string, any>): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined && value !== null && value !== '') params[key] = String(value);
  }
  return params;
}
