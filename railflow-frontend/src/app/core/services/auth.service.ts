import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  JwtResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest
} from '../models/auth.model';
import { Role } from '../models/user.model';

const TOKEN_KEY = 'railflow_token';
const USER_KEY = 'railflow_user';

interface StoredUser {
  email: string;
  name: string;
  role: Role;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/auth`;

  /** Reactive signal holding the currently logged-in user (or null). */
  readonly currentUser = signal<StoredUser | null>(this.readUser());

  // ── Public endpoints ───────────────────────────────────────────

  login(req: LoginRequest): Observable<JwtResponse> {
    return this.http.post<ApiResponse<JwtResponse>>(`${this.base}/login`, req).pipe(
      tap(x=>console.log(x)),
      map(r => r.data),
      tap(jwt => this.storeSession(jwt))
    );
  }

  register(req: RegisterRequest): Observable<RegisterResponse> {
    return this.http
      .post<ApiResponse<RegisterResponse>>(`${this.base}/register`, req)
      .pipe(map(r => r.data));
  }

  forgotPassword(req: ForgotPasswordRequest): Observable<string> {
    return this.http
      .post<ApiResponse<string>>(`${this.base}/forgot-password`, req)
      .pipe(map(r => r.data));
  }

  resetPassword(req: ResetPasswordRequest): Observable<void> {
    return this.http
      .put<ApiResponse<void>>(`${this.base}/reset-password`, req)
      .pipe(map(r => r.data));
  }

  // ── Authenticated endpoint ─────────────────────────────────────

  changePassword(req: ChangePasswordRequest): Observable<void> {
    return this.http
      .put<ApiResponse<void>>(`${this.base}/change-password`, req)
      .pipe(map(r => r.data));
  }

  // ── Session helpers ────────────────────────────────────────────

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  // if token is there returns true,as ! converts the value to boolean and flips
  //"eyJhbGciOi..." -> !token(false) , !!token(true)=converts the string to true,flips 
  // back to false and flips back to true again
  // null -> !token(true) , !token(false)
  getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  const payload = JSON.parse(atob(token.split('.')[1]));
  //getting 1st part,convert encoded to json string and parse method converts to js object
  if (Math.floor(Date.now() / 1000) > payload.exp) {
    this.logout(); 
    return null;
  }

  return token;
}

  getRole(): Role | null {
    return this.currentUser()?.role ?? null;
    // currentUser is type of StoredUser so it has role
  }

  /**
   * Decode the userId claim from the JWT (set in auth-service JwtUtil.generateToken).
   * Returns null if no token / decoding fails / claim missing.
   */
  getUserId(): number | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/'); //converting to standard base64 for decoding
      const payload = JSON.parse(atob(base64));
      // atob-decodes base64 encoded to string and parse string to js object
      // atob(base64) - Decode a Base64-encoded string into a normal string
      return typeof payload.userId === 'number' ? payload.userId : null;
    } catch {
      return null;
    }
  }

  // ── Internal ───────────────────────────────────────────────────

  private storeSession(jwt: JwtResponse): void {
    localStorage.setItem(TOKEN_KEY, jwt.token);
    const user: StoredUser = {
      email: jwt.email,
      name: jwt.name,
      role: jwt.role as Role
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private readUser(): StoredUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  }
}
