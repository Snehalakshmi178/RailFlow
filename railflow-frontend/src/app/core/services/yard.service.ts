import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { YardRequest, YardResponse } from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class YardService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/yards`;

  /** POST /api/yards  — ADMIN, YARD_MANAGER */
  create(body: YardRequest): Observable<YardResponse> {
    return this.http
      .post<ApiResponse<YardResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/yards  — ADMIN, YARD_MANAGER, DISPATCHER */
  list(): Observable<YardResponse[]> {
    return this.http
      .get<ApiResponse<YardResponse[]>>(this.base)
      .pipe(map(r => r.data));
  }
}
