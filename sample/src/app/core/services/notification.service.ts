import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  NotificationCategory,
  NotificationCreateRequest,
  NotificationResponse,
  NotificationStatus,
  NotificationStatusRequest
} from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/notifications`;

  /** POST /api/notifications  — ADMIN */
  create(body: NotificationCreateRequest): Observable<NotificationResponse> {
    return this.http
      .post<ApiResponse<NotificationResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/notifications?status=&category=  — current user's notifications */
  getMine(status?: NotificationStatus | '',
          category?: NotificationCategory | ''): Observable<NotificationResponse[]> {
    let params = new HttpParams();
    if (status)   params = params.set('status', status);
    if (category) params = params.set('category', category);
    return this.http
      .get<ApiResponse<NotificationResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/notifications/all?status=&category=  — ADMIN */
  getAll(status?: NotificationStatus | '',
         category?: NotificationCategory | ''): Observable<NotificationResponse[]> {
    let params = new HttpParams();
    if (status)   params = params.set('status', status);
    if (category) params = params.set('category', category);
    return this.http
      .get<ApiResponse<NotificationResponse[]>>(`${this.base}/all`, { params })
      .pipe(map(r => r.data));
  }

  /** PUT /api/notifications/{id}/status */
  updateStatus(id: number, body: NotificationStatusRequest): Observable<NotificationResponse> {
    return this.http
      .put<ApiResponse<NotificationResponse>>(`${this.base}/${id}/status`, body)
      .pipe(map(r => r.data));
  }
}
