import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { YardSlotRequest, YardSlotResponse } from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class YardSlotService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/yard-slots`;

  /** POST /api/yard-slots  — ADMIN, YARD_MANAGER */
  configure(body: YardSlotRequest): Observable<YardSlotResponse> {
    return this.http
      .post<ApiResponse<YardSlotResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/yard-slots  — ADMIN, YARD_MANAGER, DISPATCHER */
  getSlotMap(): Observable<YardSlotResponse[]> {
    return this.http
      .get<ApiResponse<YardSlotResponse[]>>(this.base)
      .pipe(map(r => r.data));
  }

  /** GET /api/yard-slots/yard/{yardId}  — ADMIN, YARD_MANAGER, DISPATCHER */
  getByYard(yardId: number): Observable<YardSlotResponse[]> {
    return this.http
      .get<ApiResponse<YardSlotResponse[]>>(`${this.base}/yard/${yardId}`)
      .pipe(map(r => r.data));
  }
}
