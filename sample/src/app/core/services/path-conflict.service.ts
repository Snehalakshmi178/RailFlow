import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PathConflictResponse, ResolveConflictRequest } from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class PathConflictService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/path-conflicts`;

  /** GET /api/path-conflicts  — ADMIN, DISPATCHER, YARD_MANAGER */
  listUnresolved(): Observable<PathConflictResponse[]> {
    return this.http
      .get<ApiResponse<PathConflictResponse[]>>(this.base)
      .pipe(map(r => r.data));
  }

  /** PUT /api/path-conflicts/{id}/resolve  — ADMIN, DISPATCHER */
  resolve(id: number, body: ResolveConflictRequest): Observable<PathConflictResponse> {
    return this.http
      .put<ApiResponse<PathConflictResponse>>(`${this.base}/${id}/resolve`, body)
      .pipe(map(r => r.data));
  }
}
