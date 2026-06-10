import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  MaintenanceRequest,
  MaintenanceResponse,
  MaintenanceStatus,
  MaintenanceStatusRequest
} from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/maintenance-records`;

  /** POST /api/maintenance-records  — ADMIN, MAINTENANCE_CREW, LOCOMOTIVE_ENGINEER */
  create(body: MaintenanceRequest): Observable<MaintenanceResponse> {
    return this.http
      .post<ApiResponse<MaintenanceResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/maintenance-records?status=&timetableId= */
  list(status?: MaintenanceStatus | '', timetableId?: number | null): Observable<MaintenanceResponse[]> {
    let params = new HttpParams();
    if (status)              params = params.set('status', status);
    if (timetableId != null) params = params.set('timetableId', String(timetableId));
    return this.http
      .get<ApiResponse<MaintenanceResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/maintenance-records/{id} */
  getById(id: number): Observable<MaintenanceResponse> {
    return this.http
      .get<ApiResponse<MaintenanceResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  /** PUT /api/maintenance-records/{id}/status */
  changeStatus(id: number, body: MaintenanceStatusRequest): Observable<MaintenanceResponse> {
    return this.http
      .put<ApiResponse<MaintenanceResponse>>(`${this.base}/${id}/status`, body)
      .pipe(map(r => r.data));
  }
}
