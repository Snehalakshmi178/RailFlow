import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { UpdateUserRequest, User, UserStatus } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/users`;

  /** GET /api/users?status=ACTIVE  (ADMIN only) */
  list(status?: UserStatus | ''): Observable<User[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<User[]>(this.base, { params });
  }

  /** GET /api/users/{id} (ADMIN only) */
  getById(id: number): Observable<User> {
    return this.http.get<User>(`${this.base}/${id}`);
  }

  /** PUT /api/users/{id} (ADMIN only) */
  update(id: number, body: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.base}/${id}`, body);
  }
}
