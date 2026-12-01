import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (typeof error.error === 'string' && error.error) {
      return error.error;
    }
    if (typeof error.error?.message === 'string') {
      return error.error.message;
    }
    return error.message;
  }
  return 'An unexpected error occurred.';
}
