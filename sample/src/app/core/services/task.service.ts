import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  TaskCreateRequest,
  TaskResponse,
  TaskStatus,
  TaskStatusRequest
} from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/tasks`;

  /** POST /api/tasks  — ADMIN */
  create(body: TaskCreateRequest): Observable<TaskResponse> {
    return this.http
      .post<ApiResponse<TaskResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/tasks?status=  — most roles see their own tasks */
  getMine(status?: TaskStatus | ''): Observable<TaskResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<TaskResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/tasks/all?status=  — ADMIN */
  getAll(status?: TaskStatus | ''): Observable<TaskResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http
      .get<ApiResponse<TaskResponse[]>>(`${this.base}/all`, { params })
      .pipe(map(r => r.data));
  }

  /** PUT /api/tasks/{id}/status */
  updateStatus(id: number, body: TaskStatusRequest): Observable<TaskResponse> {
    return this.http
      .put<ApiResponse<TaskResponse>>(`${this.base}/${id}/status`, body)
      .pipe(map(r => r.data));
  }
}
