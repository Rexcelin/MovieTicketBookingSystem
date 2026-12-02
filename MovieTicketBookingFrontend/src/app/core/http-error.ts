import { HttpErrorResponse } from '@angular/common/http';

/** Turns any backend error into one readable sentence. */
export function errorMessage(err: unknown): string {
  const e = err as HttpErrorResponse;
  if (e?.status === 0) {
    return 'Cannot reach the server. Make sure the backend is running.';
  }
  const body = e?.error;
  if (body && typeof body === 'object') {
    if (typeof body.message === 'string' && body.message) return body.message;
    if (body.errors && typeof body.errors === 'object') {
      const msgs = (Object.values(body.errors) as string[][]).flat();
      if (msgs.length) return msgs.join(' ');
    }
    if (typeof body.title === 'string' && body.title) return body.title;
  }
  if (typeof body === 'string' && body) return body;
  if (e?.status === 401) return 'Please log in again.';
  if (e?.status === 403) return 'You do not have permission to do this.';
  return 'Something went wrong. Please try again.';
}
