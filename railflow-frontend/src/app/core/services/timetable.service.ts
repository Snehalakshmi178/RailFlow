import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  
  TimetableAssetsResponse,
  TimetableRequest,
  TimetableResponse,
  TimetableStatus,
  TimetableUpdateRequest
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class TimetableService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/timetables`;

  /** POST /api/timetables  — ADMIN, DISPATCHER */
  create(body: TimetableRequest): Observable<TimetableResponse> {
    return this.http.post<ApiResponse<TimetableResponse>>(this.base, body).pipe(map(r => r.data));
  }

  /** GET /api/timetables?status=  — ADMIN, DISPATCHER */
  // Optional Paramater
  list(status?: TimetableStatus | ''): Observable<TimetableResponse[]> {
    console.log(status)
    let params = new HttpParams();
    // if status is there create params and send it to the request
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<TimetableResponse[]>>(this.base, { params })
      .pipe(map(r => {
        console.log(r)
        return r.data}));
  }

  
  

  /** GET /api/timetables/{id}/assets  — ADMIN, DISPATCHER, YARD_MANAGER */
  getAssets(id: number): Observable<TimetableAssetsResponse> {
    return this.http
      .get<ApiResponse<TimetableAssetsResponse>>(`${this.base}/${id}/assets`)
      .pipe(map(r => r.data));
  }

  /** PUT /api/timetables/{id}  — ADMIN, DISPATCHER */
  update(id: number, body: TimetableUpdateRequest): Observable<TimetableResponse> {
    return this.http
      .put<ApiResponse<TimetableResponse>>(`${this.base}/${id}`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/timetables/status/{id}  — ADMIN, DISPATCHER */
  updateStatus(id: number, status: TimetableStatus): Observable<TimetableResponse> {
    return this.http
      .put<ApiResponse<TimetableResponse>>(`${this.base}/status/${id}`, { status })
      .pipe(map(r => r.data));
  }
}
