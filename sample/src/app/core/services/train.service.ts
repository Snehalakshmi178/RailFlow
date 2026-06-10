import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { TrainRequest, TrainResponse, TrainStatus } from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class TrainService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/trains`;

  /** POST /api/trains  — ADMIN */
  create(body: TrainRequest): Observable<TrainResponse> {
    return this.http.post<ApiResponse<TrainResponse>>(this.base, body).pipe(map(r => r.data));
  }

  /** GET /api/trains?status=  — ADMIN, DISPATCHER */
  list(status?: TrainStatus | ''): Observable<TrainResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<TrainResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/trains/{id}  — ADMIN */
  getById(id: number): Observable<TrainResponse> {
    return this.http
      .get<ApiResponse<TrainResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  /** PUT /api/trains/{id}  — ADMIN */
  update(id: number, body: TrainRequest): Observable<TrainResponse> {
    return this.http
      .put<ApiResponse<TrainResponse>>(`${this.base}/${id}`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/trains/{id}/status  — ADMIN */
  changeStatus(id: number, status: TrainStatus): Observable<TrainResponse> {
    return this.http
      .put<ApiResponse<TrainResponse>>(`${this.base}/${id}/status`, { status })
      .pipe(map(r => r.data));
  }
}
