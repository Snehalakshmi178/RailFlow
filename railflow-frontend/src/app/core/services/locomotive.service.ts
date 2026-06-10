import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AssetOperationalStatus,
  LocomotiveRequest,
  LocomotiveResponse
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class LocomotiveService {
  private readonly http = inject(HttpClient);
  /** Backend mapping is `/api/locomotive` (singular). */
  private readonly base = `${environment.apiBaseUrl}/api/locomotive`;

  /** POST /api/locomotive  — ADMIN */
  create(body: LocomotiveRequest): Observable<LocomotiveResponse> {
    return this.http.post<ApiResponse<LocomotiveResponse>>(this.base, body).pipe(map(r => r.data));
  }

  /** GET /api/locomotive?status=  — ADMIN, DISPATCHER */
  list(status?: AssetOperationalStatus | ''): Observable<LocomotiveResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<LocomotiveResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** PUT /api/locomotive/{id}/status  — ADMIN, MAINTENANCE_CREW */
  changeStatus(id: number, status: AssetOperationalStatus): Observable<LocomotiveResponse> {
    return this.http
      .put<ApiResponse<LocomotiveResponse>>(`${this.base}/${id}/status`, { status })
      .pipe(map(r => r.data));
  }
}
