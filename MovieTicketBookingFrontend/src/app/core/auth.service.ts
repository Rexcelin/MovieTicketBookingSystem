import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { API_URL } from './api-config';
import {
  AuthResponse, CurrentUser, LoginRequest, MeResponse,
  RefreshResponse, RegisterRequest, TokenResponse
} from './models';

const ACCESS_KEY = 'mtb.accessToken';
const REFRESH_KEY = 'mtb.refreshToken';
const USER_KEY = 'mtb.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private refreshInFlight$?: Observable<void>;

  /** The logged-in user (null when logged out). Read it in templates as auth.user(). */
  readonly user = signal<CurrentUser | null>(this.readStoredUser());

  get accessToken(): string | null { return localStorage.getItem(ACCESS_KEY); }
  get refreshToken(): string | null { return localStorage.getItem(REFRESH_KEY); }
  get isLoggedIn(): boolean { return !!this.user() && !!this.refreshToken; }
  get isAdmin(): boolean { return this.user()?.roles.includes('Admin') ?? false; }

  register(request: RegisterRequest): Observable<CurrentUser> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, request)
      .pipe(switchMap((res) => this.completeSignIn(res)));
  }

  login(request: LoginRequest): Observable<CurrentUser> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, request)
      .pipe(switchMap((res) => this.completeSignIn(res)));
  }

  /** Revokes the refresh token on the server and clears the local session. */
  logout(): Observable<void> {
    const refreshToken = this.refreshToken;
    this.clearSession();
    if (!refreshToken) return of(void 0);
    return this.http.post(`${API_URL}/auth/logout`, { refreshToken })
      .pipe(map(() => void 0), catchError(() => of(void 0)));
  }

  /** Gets a new access token. Several requests failing at once share ONE refresh call. */
  refreshAccessToken(): Observable<void> {
    const refreshToken = this.refreshToken;
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.http
        .post<RefreshResponse>(`${API_URL}/auth/refresh`, { refreshToken })
        .pipe(
          tap((res) => this.saveTokens(res.tokens)),
          map(() => void 0),
          finalize(() => (this.refreshInFlight$ = undefined)),
          shareReplay(1)
        );
    }
    return this.refreshInFlight$;
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  // ---------- private helpers ----------

  /** Save tokens, then ask /api/auth/me for the roles (Admin / Customer). */
  private completeSignIn(res: AuthResponse): Observable<CurrentUser> {
    if (!res.tokens) return throwError(() => new Error('Server did not return tokens.'));
    this.saveTokens(res.tokens);

    return this.http.get<MeResponse>(`${API_URL}/auth/me`).pipe(
      map((me) => {
        const user: CurrentUser = {
          userId: res.userId,
          fullName: res.fullName,
          email: res.email,
          roles: me.roles ?? []
        };
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this.user.set(user);
        return user;
      }),
      catchError((err) => {
        this.clearSession();
        return throwError(() => err);
      })
    );
  }

  private saveTokens(tokens: TokenResponse): void {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  }

  private readStoredUser(): CurrentUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as CurrentUser) : null;
    } catch {
      return null;
    }
  }
}
