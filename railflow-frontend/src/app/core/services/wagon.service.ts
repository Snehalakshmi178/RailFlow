import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AssetOperationalStatus,
  WagonRequest,
  WagonResponse,
  WagonType
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class WagonService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/wagons`;

  /** POST /api/wagons  — ADMIN */
  create(body: WagonRequest): Observable<WagonResponse> {
    return this.http.post<ApiResponse<WagonResponse>>(this.base, body).pipe(map(r => r.data));
  }

  /** GET /api/wagons?type=&status=  — ADMIN, DISPATCHER */
  list(type?: WagonType | '', status?: AssetOperationalStatus | ''): Observable<WagonResponse[]> {
    let params = new HttpParams();
    if (type)   params = params.set('type', type);
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<WagonResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/wagons/{id}  — ADMIN, DISPATCHER */
  getById(id: number): Observable<WagonResponse> {
    return this.http
      .get<ApiResponse<WagonResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  /** PUT /api/wagons/{id}  — ADMIN */
  update(id: number, body: WagonRequest): Observable<WagonResponse> {
    return this.http
      .put<ApiResponse<WagonResponse>>(`${this.base}/${id}`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/wagons/{id}/status  — ADMIN, MAINTENANCE_CREW */
  changeStatus(id: number, status: AssetOperationalStatus): Observable<WagonResponse> {
    return this.http
      .put<ApiResponse<WagonResponse>>(`${this.base}/${id}/status`, { status })
      .pipe(map(r => r.data));
  }
}
