import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * 1. Adds "Authorization: Bearer <token>" to every API call.
 * 2. If the API answers 401 (access token expired), refreshes the token once and retries.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isAuthCall = /\/api\/auth\/(login|register|refresh|logout)/i.test(req.url);

  const withToken = (r: HttpRequest<unknown>) => {
    const token = auth.accessToken;
    return token && !isAuthCall
      ? r.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : r;
  };

  const goToLogin = () => {
    auth.clearSession();
    router.navigate(['/login']);
  };

  return next(withToken(req)).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401 || isAuthCall) {
        return throwError(() => err);
      }
      if (!auth.refreshToken) {
        goToLogin();
        return throwError(() => err);
      }
      return auth.refreshAccessToken().pipe(
        catchError((refreshErr) => {
          goToLogin();
          return throwError(() => refreshErr);
        }),
        switchMap(() => next(withToken(req)))
      );
    })
  );
};
